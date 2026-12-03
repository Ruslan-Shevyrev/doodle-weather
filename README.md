# Doodle Weather

A jQuery plugin for animated rain, snow, and optional lightning over a page or an individual element.

## Quick start

Open `index.html` in a browser to try the demo. The demo loads jQuery from a CDN and needs an internet connection. To use the plugin on your site, load jQuery first, then `doodle-weather.js`, and initialize the effect after the DOM is ready.

```html
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="doodle-weather.js"></script>
<script>
  jQuery(function ($) {
    $('body').doodleWeather({ effect: 'rain', intensity: 0.6, lightning: true, lightningFrequency: 12, lightningFlash: 0.06 });
  });
</script>
```

Use `$('body')` for the whole viewport or a selector such as `$('.hero')` to limit the effect to a block. Each matched element gets its own canvas. The canvas lets pointer input pass through to the content underneath. Use a modern browser with Canvas 2D support.

| Option | Default | Meaning |
| --- | --- | --- |
| `effect` | `'rain'` | `'rain'` or `'snow'` |
| `intensity` | `0.5` | Particle density from `0` to `1` |
| `wind` | `0` | Horizontal drift in pixels per second. Negative values blow left, positive values blow right, and `0` is calm. Rain tilts with the wind. Try `400` for a visible rightward slant |
| `lightning` | `false` | Enables occasional lightning with rain |
| `lightningFrequency` | `7` | Average flashes per minute while the animation is running, from `0` (off) to `60`. Intervals vary randomly |
| `lightningFlash` | `0.06` | Peak opacity of the brief page-wide glow, even when the rain is limited to an element. Use `0` to turn off the glow or up to `0.15` for a brighter flash |

Call the plugin again to replace an existing effect. Call `destroy` before removing a target to stop the animation and remove the overlay.

```js
$('.hero').doodleWeather({ effect: 'snow', intensity: 0.4, wind: 20 });
$('.hero').doodleWeather('destroy');
```

Animations pause while the tab is hidden and while the system's reduced-motion preference is enabled.

The original `doodleRain()` method remains available as a convenience alias. It accepts `lightning`, `lightningFrequency`, `lightningFlash`, `wind` (pixels per second), and `intensity`. The old `strength` setting maps to `intensity` by dividing by 40 when `intensity` is omitted. The original `size` and `sizeKoef` options were retired.
