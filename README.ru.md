# Doodle Weather

[Read in English](README.md)

Плагин jQuery для дождя, снега, тумана, солнечного и лунного света и молний на всей странице или внутри отдельного элемента.

[Открыть демо](https://ruslan-shevyrev.github.io/doodle-weather/)

![Демо Doodle Weather с дождём, туманом и солнечным светом](demo.png)

## Быстрый старт

Для локального просмотра откройте `index.html` в браузере. Демо загружает jQuery с CDN. Чтобы подключить плагин к своему сайту, загрузите jQuery, затем `doodle-weather.js` и запустите эффект после готовности DOM.

```html
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="doodle-weather.js"></script>
<script>
  jQuery(function ($) {
    $('body').doodleWeather({ effect: 'rain', intensity: 0.6, lightning: true, lightningFrequency: 12, lightningFlash: 0.06 });
  });
</script>
```

Используйте `$('body')` для всей видимой области страницы или селектор вроде `$('.hero')` для отдельного блока. Каждый выбранный элемент получает свой холст Canvas 2D, который пропускает клики.

## Настройки

| Параметр | По умолчанию | Описание |
| --- | --- | --- |
| `effect` | `'rain'` | Дождь (`'rain'`), снег (`'snow'`), туман (`'fog'`), солнечный (`'sun'`) или лунный (`'moon'`) свет |
| `intensity` | `0.5` | Плотность осадков или интенсивность самостоятельного эффекта, от `0` до `1` |
| `fog` | `false` | Добавляет туман поверх другого эффекта |
| `fogIntensity` | `0.5` или `intensity` в режиме тумана | Прозрачность тумана от `0` до `1` |
| `sunlight` | `false` | Добавляет тёплый солнечный свет |
| `sunlightIntensity` | `0.5` или `intensity` в режиме солнца | Яркость от `0` до `1` |
| `sunlightPosition` | `'right'` | Положение света сверху. Допустимы `'left'`, `'center'` и `'right'` |
| `moonlight` | `false` | Добавляет холодный лунный свет |
| `moonlightIntensity` | `0.5` или `intensity` в режиме луны | Яркость от `0` до `1` |
| `moonlightPosition` | `'right'` | Положение света сверху. Допустимы `'left'`, `'center'` и `'right'` |
| `wind` | `0` | Горизонтальный снос в пикселях в секунду. Отрицательные значения направляют частицы влево, положительные — вправо. Туман дрейфует даже при `0` |
| `lightning` | `false` | Включает молнии во время дождя |
| `lightningFrequency` | `7` | Среднее число вспышек в минуту, от `0` до `60`. Интервалы случайны |
| `lightningFlash` | `0.06` | Прозрачность краткой подсветки всей страницы. `0` отключает подсветку, максимальное значение — `0.15` |

Повторный вызов заменяет эффект на выбранном элементе. Перед удалением элемента вызовите `destroy`, чтобы остановить анимацию и убрать холст.

```js
$('body').doodleWeather({ effect: 'rain', lightning: true, fog: true, fogIntensity: 0.35 });
$('.hero').doodleWeather({ effect: 'fog', intensity: 0.6, wind: -250, sunlight: true, sunlightPosition: 'left' });
$('.hero').doodleWeather({ effect: 'moon', moonlightIntensity: 0.6, moonlightPosition: 'center' });
$('.hero').doodleWeather('destroy');
```

Анимация приостанавливается на скрытой вкладке и при включённой системной настройке уменьшения движения.

Метод `doodleRain()` доступен для совместимости. Он принимает настройки дождя и дополнительных слоёв. Если `intensity` не задана, старый параметр `strength` делится на 40. Параметры `size` и `sizeKoef` больше не используются.

<table>
  <tr>
    <td valign="center" width="49%"><img src="https://github.com/Ruslan-Shevyrev/Ruslan-Shevyrev/blob/main/logoRS/logo_mini.gif" alt="RS"></td>
    <td valign="center" width="49%"><img src="https://github.com/Ruslan-Shevyrev/Ruslan-Shevyrev/blob/main/logoRS/logoRS_FULL.png" alt="Ruslan Shevyrev"></td>
  </tr>
</table>
