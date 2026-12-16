// Runs the smoke checks inside the installed Android app, by attaching to its web view over adb.
// Usage: node e2e/android.cjs [screenshot-dir]
const { _android: android } = require('playwright');
const { runChecks } = require('./checks.cjs');

const PKG = 'com.sheetbeater.app';
const ALLOW_BUTTONS = ['permission_allow_foreground_only_button', 'permission_allow_button'];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Finds a button of the system permission dialog on screen and returns the point to tap, using only adb. */
async function findAllowButton(device) {
  const xml = (await device.shell('uiautomator dump /sdcard/window.xml >/dev/null 2>&1; cat /sdcard/window.xml')).toString();
  for (const id of ALLOW_BUTTONS) {
    const node = xml.match(new RegExp(`<node[^>]*resource-id="[^"]*:id/${id}"[^>]*>`));
    const bounds = node?.[0].match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
    if (bounds) {
      const [x1, y1, x2, y2] = bounds.slice(1).map(Number);
      return { id, x: Math.round((x1 + x2) / 2), y: Math.round((y1 + y2) / 2) };
    }
  }
  return null;
}

/** Why Android last ended the app's processes (crash, low memory, a signal, ...), as the system recorded it. */
async function exitInfo(device) {
  const out = await device.shell(`dumpsys activity exit-info ${PKG}`).then((b) => b.toString(), () => '');
  const lines = out.split('\n').filter((l) => /process=|reason=|subreason=|description=|timestamp=|importance=|rss=|pss=/.test(l));
  return `how Android says the app's processes ended:\n${lines.slice(0, 24).join('\n') || '  (nothing recorded)'}`;
}

/**
 * What ties the app to Google Play services' font provider. Android ends every process holding such
 * a tie when Play services itself restarts, which a freshly started emulator does while it updates.
 */
async function fontProviderUse(device, when) {
  const sh = (cmd) => device.shell(cmd).then((b) => b.toString().trim(), () => '');
  // Filtered here rather than with the device's grep, which crashed on these patterns.
  const dump = (await sh('dumpsys activity providers')).split('\n');
  const at = dump.findIndex((l) => l.includes('fonts.provider.FontsProvider}'));
  const held = at < 0 ? '' : dump.slice(at, at + 14).filter((l) => /FontsProvider}|Connections|->/.test(l)).join('\n');
  const asked = (await sh('logcat -d -s FontLog:*')).split('\n').filter((l) => /Received query|no metadata/.test(l)).slice(-12).join('\n');
  console.log(`font provider ${when}:\n  connections:\n${held || '    (provider not running)'}\n  requests in the system log:\n${asked || '    (none)'}`);
}

/**
 * Connects to the device and to the app's web view, and waits for the start screen.
 * The first call wipes the app's data and launches it; later calls only bring it forward.
 */
async function attach(fresh) {
  const [device] = await android.devices();
  if (!device) throw new Error('no Android device attached');
  try {
    if (fresh) {
      console.log(`device ${device.model()} (${device.serial()}), Android ${(await device.shell('getprop ro.build.version.release')).toString().trim()}`);
      await device.shell(`pm clear ${PKG}`);
      // A fresh device shows a one-time "Viewing full screen" tip over the first full-screen app, which would cover the dialog below.
      await device.shell('settings put secure immersive_mode_confirmations confirmed');
    }
    await device.shell(`am start -n ${PKG}/.MainActivity`);
    const webview = await device.webView({ pkg: PKG }, { timeout: 120000 });
    const page = await webview.page();
    await page.waitForSelector('.tab', { timeout: 60000 });
    return { device, page };
  } catch (e) {
    // If the app itself crashed, say so: a retry must not hide that.
    const crashes = await device.shell('logcat -d -b crash -t 60').then((b) => b.toString().trim(), () => '');
    if (crashes) console.log(`crash log at start-up:\n${crashes}`);
    console.log(await exitInfo(device));
    await device.close().catch(() => undefined);
    throw e;
  }
}

(async () => {
  const shots = process.argv[2];
  // On a cold start the web view sometimes replaces the page we attached to before the app has drawn
  // anything. Nothing has been checked at that point, so connect again to the page that stayed.
  let device;
  let page;
  for (let attempt = 1; ; attempt++) {
    try {
      ({ device, page } = await attach(attempt === 1));
      break;
    } catch (e) {
      if (attempt === 3 || !/has been closed/.test(String(e))) throw e;
      console.log(`the web view's page closed during start-up; connecting again (attempt ${attempt + 1} of 3)`);
      await sleep(3000);
    }
  }
  const screenshot = shots ? (name) => device.screenshot({ path: `${shots}/android-${name}.png` }) : undefined;
  console.log(`web view: ${await page.evaluate(() => `${navigator.userAgent} at ${location.origin}`)}`);
  const granted = async () => (await device.shell(`dumpsys package ${PKG}`)).toString().match(/RECORD_AUDIO: granted=(\w+)/)?.[1];
  console.log(`microphone permission before the app asks: granted=${await granted()}`);
  if (screenshot) await screenshot('start');
  await fontProviderUse(device, 'after start-up');

  const rotation = (await device.shell('dumpsys window displays')).toString().match(/mCurrentRotation=(\w+)|mRotation=(\w+)/);
  console.log(`display rotation with the app open: ${rotation ? rotation[1] ?? rotation[2] : 'unknown'}`);

  // The app asks for the microphone only when its switch is turned on; answer the system dialog like a person would.
  const onMicPrompt = async () => {
    for (let attempt = 0; attempt < 20; attempt++) {
      const button = await findAllowButton(device);
      if (button) {
        if (screenshot) await screenshot('mic-prompt');
        await device.shell(`input tap ${button.x} ${button.y}`);
        console.log(`system microphone dialog appeared and was allowed (${button.id})`);
        return;
      }
      await sleep(500);
    }
    console.log('no system microphone dialog appeared within 10 s');
  };

  const { failed: checksFailed } = await runChecks(page, { touch: false, mic: 'required', onMicPrompt, screenshot });
  console.log(`microphone permission afterwards: granted=${await granted()}`);
  const running = (await device.shell(`pidof ${PKG}`)).toString().trim();
  console.log(`app process at the end: ${running ? `running (pid ${running})` : 'NOT RUNNING'}`);
  await fontProviderUse(device, 'at the end');
  const crashes = (await device.shell('logcat -d -b crash -t 80')).toString().trim();
  if (crashes) console.log(`crash log:\n${crashes}`);

  // Play services restarts on real phones too, whenever it updates. Make it happen and see the app stay up.
  let failed = checksFailed;
  const gms = (await device.shell('pidof com.google.android.gms.persistent')).toString().trim();
  if (running && gms) {
    await device.shell(`su 0 kill -9 ${gms}`).catch(() => undefined);
    await sleep(4000);
    const gmsNow = (await device.shell('pidof com.google.android.gms.persistent')).toString().trim();
    const appNow = (await device.shell(`pidof ${PKG}`)).toString().trim();
    if (gmsNow === gms) console.log('could not restart Play services on this device, so that was not checked');
    else if (appNow === running) console.log(`PASS  app stays up when Play services restarts: still pid ${appNow}`);
    else {
      console.log(`FAIL  app stays up when Play services restarts: was pid ${running}, now ${appNow || 'not running'}`);
      failed = true;
    }
  }
  if (!running || failed) {
    console.log(await exitInfo(device));
    const log = (await device.shell('logcat -d -t 400 -s Capacitor:* Capacitor/Console:* chromium:* cr_media:* ActivityManager:I AndroidRuntime:*')).toString();
    console.log(`recent app log:\n${log.split('\n').slice(-120).join('\n')}`);
    // The lines that say who ended a process and why: the low-memory killer, a lost web view renderer, a native crash.
    const deaths = (await device.shell(`logcat -d | grep -iE "sheetbeater|lowmemorykiller|lmkd|renderer|aw_browser|has died|Killing [0-9]+|Fatal signal|am_kill|am_proc_died" | tail -n 60`)).toString();
    console.log(`process deaths in the system log:\n${deaths}`);
  }
  if (screenshot) await screenshot('end');
  await device.close();
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
