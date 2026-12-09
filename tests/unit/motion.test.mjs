import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { motionBootstrap, MOTION_KEY, INTRO_KEY } from "../../lib/motion.ts";

/** Runs the inline head script in a minimal stand-in for the browser. */
function boot({ stored = null, deviceReduces = false, pathname = "/", introSeen = false, storageThrows = false } = {}) {
  const dataset = {};
  const session = new Map(introSeen ? [[INTRO_KEY, "1"]] : []);
  const timers = [];
  vm.runInNewContext(motionBootstrap, {
    document: { documentElement: { dataset } },
    localStorage: {
      getItem: (key) => {
        if (storageThrows) throw new Error("blocked");
        return key === MOTION_KEY ? stored : null;
      },
    },
    sessionStorage: {
      getItem: (key) => {
        if (storageThrows) throw new Error("blocked");
        return session.get(key) ?? null;
      },
      setItem: (key, value) => session.set(key, value),
    },
    matchMedia: () => ({ matches: deviceReduces }),
    location: { pathname },
    setTimeout: (fn, ms) => timers.push([fn, ms]),
  });
  return { dataset, session, timers };
}

test("animation runs by default and waits for the entrance script", () => {
  const { dataset } = boot();
  assert.equal(dataset.motion, "full");
  assert.equal(dataset.reveal, "pending");
});

test("the device's reduce-motion setting is honoured without any control", () => {
  const { dataset, session } = boot({ deviceReduces: true });
  assert.equal(dataset.motion, "reduce");
  assert.equal(dataset.reveal, undefined);
  assert.equal(dataset.intro, undefined);
  assert.equal(session.size, 0);
});

test("a stored request to reduce animation is honoured", () => {
  assert.equal(boot({ stored: "reduce" }).dataset.motion, "reduce");
});

test("any other stored value follows the device", () => {
  for (const stored of ["full", "on", "", "true"]) assert.equal(boot({ stored }).dataset.motion, "full", stored);
});

test("content is never left hidden if the entrance script does not arrive", () => {
  const { dataset, timers } = boot({ pathname: "/about/" });
  const [release, delay] = timers[0];
  assert.ok(delay <= 4000);
  release();
  assert.equal(dataset.reveal, "off");
});

test("the homepage introduction plays once per browser session", () => {
  const first = boot();
  assert.equal(first.dataset.intro, "run");
  assert.equal(first.session.get(INTRO_KEY), "1");
  first.timers.at(-1)[0]();
  assert.equal(first.dataset.intro, "done");
  assert.equal(boot({ introSeen: true }).dataset.intro, undefined);
  assert.equal(boot({ pathname: "/about/" }).dataset.intro, undefined);
});

test("blocked storage does not break the page", () => {
  const { dataset } = boot({ storageThrows: true });
  assert.equal(dataset.motion, "full");
  assert.equal(dataset.intro, undefined);
});
