# Doodle Weather

[Читать на русском](README.ru.md)

A jQuery plugin for animated rain, snow, fog, sunlight, moonlight, and optional lightning over a page or an individual element.

[Live demo](https://ruslan-shevyrev.github.io/doodle-weather/)

![Doodle Weather demo with rain, fog, and sunlight](demo.png)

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
| `effect` | `'rain'` | `'rain'`, `'snow'`, `'fog'`, `'sun'`, or `'moon'` |
| `intensity` | `0.5` | Rain and snow density or default brightness in standalone fog, sunlight, and moonlight modes, from `0` to `1` |
| `fog` | `false` | Adds a layer of fog to rain, snow, or sunlight |
| `sunlight` | `false` | Adds warm light to rain, snow, or fog |
| `sunlightIntensity` | `0.5` with other effects, `intensity` in standalone sunlight mode | Sunlight brightness from `0` to `1` |
| `sunlightPosition` | `'right'` | Horizontal position of the light near the top edge. Use `'left'`, `'center'`, or `'right'` |
| `moonlight` | `false` | Adds cool blue light over another effect |
| `moonlightIntensity` | `0.5` with other effects, `intensity` in standalone moonlight mode | Moonlight brightness from `0` to `1` |
| `moonlightPosition` | `'right'` | Horizontal position near the top edge. Use `'left'`, `'center'`, or `'right'` |
| `fogIntensity` | `0.5` with rain or snow, `intensity` in standalone fog mode | Fog opacity from `0` to `1` |
| `wind` | `0` | Horizontal drift in pixels per second. Negative values blow left, positive values blow right, and `0` is calm. Rain tilts with the wind. Try `400` for a visible rightward slant. Fog moves slowly in the same direction and drifts gently at `0` |
| `lightning` | `false` | Enables occasional lightning with rain |
| `lightningFrequency` | `7` | Average flashes per minute while the animation is running, from `0` (off) to `60`. Intervals vary randomly |
| `lightningFlash` | `0.06` | Peak opacity of the brief page-wide glow, even when the rain is limited to an element. Use `0` to turn off the glow or up to `0.15` for a brighter flash |

Call the plugin again to replace an existing effect. Call `destroy` before removing a target to stop the animation and remove the overlay.

```js
$('body').doodleWeather({ effect: 'rain', lightning: true, fog: true, fogIntensity: 0.35 });
$('.hero').doodleWeather({ effect: 'fog', intensity: 0.6, wind: -250, sunlight: true, sunlightPosition: 'left' });
$('.hero').doodleWeather({ effect: 'moon', moonlightIntensity: 0.6, moonlightPosition: 'center' });
$('.hero').doodleWeather('destroy');
```

Animations pause while the tab is hidden and while the system's reduced-motion preference is enabled.

The original `doodleRain()` method remains available as a convenience alias. It accepts `fog`, `fogIntensity`, `sunlight`, `sunlightIntensity`, `sunlightPosition`, `moonlight`, `moonlightIntensity`, `moonlightPosition`, `lightning`, `lightningFrequency`, `lightningFlash`, `wind` (pixels per second), and `intensity`. The old `strength` setting maps to `intensity` by dividing by 40 when `intensity` is omitted. The original `size` and `sizeKoef` options were retired.

<table>
  <tr>
    <td valign="center" width="49%"><img src="https://github.com/Ruslan-Shevyrev/Ruslan-Shevyrev/blob/main/logoRS/logo_mini.gif" alt="RS"></td>
    <td valign="center" width="49%"><img src="https://github.com/Ruslan-Shevyrev/Ruslan-Shevyrev/blob/main/logoRS/logoRS_FULL.png" alt="Ruslan Shevyrev"></td>
  </tr>
</table>
