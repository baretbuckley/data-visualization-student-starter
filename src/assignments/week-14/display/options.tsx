// import * as RangeSliderPackage from "react-range-slider-input";
// import type { ComponentType } from "react";
// import type { ReactRangeSliderInputProps } from "react-range-slider-input";
import "react-range-slider-input/dist/style.css";

// function unwrapRangeSliderExport(exportValue: unknown): unknown {
//   let resolved = exportValue;

//   for (let depth = 0; depth < 3 && typeof resolved === "object" && resolved !== null; depth++) {
//     if (!("default" in resolved)) break;
//     resolved = (resolved as { default: unknown }).default;
//   }

//   return resolved;
// }

// const RangeSlider = unwrapRangeSliderExport(RangeSliderPackage) as ComponentType<ReactRangeSliderInputProps>;

export interface Options {
  range: [number, number]|null;
}

interface OptionsMenuProps {
  options: Options;
  setOptions: (options: Options) => void;
  rangeMax: [number, number];
}

export function OptionsMenue(_options: OptionsMenuProps) {
  // { _options, _setOptions, _rangeMax 
  // const handleRangeChange = (range: [number, number]) => {
  //   setOptions({ ...options, range });
  // };

  // const from = options.range ? options.range[0] : rangeMax[0];
  // const to = options.range ? options.range[1] : rangeMax[1];

  return (
    <div className="options-menu">
      {/* <div className="title">Select range of matrix sizes to include</div>

          <RangeSlider
          value={options.range ? options.range : rangeMax}
          min={from}
          max={to}
          onInput={handleRangeChange}

          />
          Min: {options.range?.[0]} Max: {options.range?.[1]} */}

      
    </div>
  );
}
