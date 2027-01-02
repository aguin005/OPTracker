// Real touch events through the browser's own input, for every gesture that
// Playwright has no word for. `on(points)` puts any number of fingers down.
export async function finger(page) {
  const session = await page.context().newCDPSession(page);
  const on = (type, points) => session.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
  return {
    on,
    down: (at) => on("touchStart", [at]),
    async move([x1, y1], [x2, y2], steps = 8) {
      for (let i = 1; i <= steps; i++) await on("touchMove", [[x1 + ((x2 - x1) * i) / steps, y1 + ((y2 - y1) * i) / steps]]);
    },
    up: () => on("touchEnd", []),
    cancel: () => on("touchCancel", []),
  };
}

// A point inside an element, from 0 to 1 each way.
export async function pointIn(locator, across = 0.5, down = 0.5) {
  const box = await locator.boundingBox();
  return [box.x + box.width * across, box.y + box.height * down];
}
