import * as d3 from "d3";
import { select } from 'd3-selection';

import type { LineGraphSpace } from "../graphSpace";
import type { Config } from "../config";


export interface LineToolTip {
  size: number,
  range?: [number, number]|null,
  handV: number,
  autoV: number,
  operationName?: string,
  operationHandV?: number,
  operationAutoV?: number,
}

export interface LineGraphData {
  size: number,
  hand: number,
  auto: number,
}

export function LineGraph(
  svg: SVGSVGElement | null,
  points: LineGraphData[],
  graphSpace: LineGraphSpace,
  selectSize: number,
  config: Config,
  setToolTip: (tip: LineToolTip | null) => void,
  onRangeChange?: (range: [number, number]|null) => void,
  selectedRange?: [number, number]|null,
  onRangePreview?: (range: [number, number]|null) => void,
) {
  const svgSel = select(svg);
  svgSel.selectAll('*').remove();

  const graph = svgSel.append('g').attr('transform', `translate(${graphSpace.margin.left},${graphSpace.margin.top})`);

  const plotWidth = graphSpace.dimensions.width - graphSpace.margin.left - graphSpace.margin.right;
  const plotHeight = graphSpace.dimensions.height - graphSpace.margin.top - graphSpace.margin.bottom;

  const zeroY = graphSpace.yScale(0);

  const bkgTickColor = config.siteColors.text;
  const bkgGridColor = config.siteColors.surfaceSecondary;
  const handVecColor = config.graphColors.hand;
  const autoVecColor = config.graphColors.auto;

  const getClosestPoint = (size: number) => {
    let minDistance = Infinity;
    let closest: LineGraphData | null = null;

    for (const point of points) {
      const distance = Math.abs(point.size - size);
      if (distance < minDistance) {
        minDistance = distance;
        closest = point;
      }
    }

    return closest;
  };

  // Background grid
  graph
    .append('g')
    .selectAll('line.grid')
    .data(graphSpace.yScale.ticks(6))
    .join('line')
    .attr('class', 'grid')
    .attr('x1', 0)
    .attr('x2', plotWidth)
    .attr('y1', (d) => graphSpace.yScale(d))
    .attr('y2', (d) => graphSpace.yScale(d))
    .attr('stroke', bkgGridColor)
    .attr('stroke-dasharray', '4 4');

  // Zero reference line
  graph
    .append('line')
    .attr('x1', -10)
    .attr('x2', plotWidth)
    .attr('y1', zeroY)
    .attr('y2', zeroY)
    .attr('stroke', bkgTickColor)
    .attr('stroke-width', 1.5);

  const xAxis = d3
    .axisBottom(graphSpace.xScale)
    .ticks(6)
    .tickFormat((d: d3.NumberValue, _index: number) => {
      const value = Number(d);
      return value.toLocaleString();
    });

  const yAxis = d3
    .axisLeft(graphSpace.yScale)
    .ticks(6)
    .tickFormat((d: d3.NumberValue) => {
      const value = Math.abs(Number(d));
      return `${value.toFixed(1)}x`;
    });

  // X axis
  graph
    .append('g')
    .attr('transform', `translate(0, ${graphSpace.yScale.range()[0]})`)
    .call((g) => xAxis(g))
    .call((g) => g.select('.domain').attr('stroke', bkgTickColor))
    .call((g) => g.selectAll('.tick line').attr('stroke', bkgTickColor))
    .call((g) => g.selectAll('.tick text').attr('font-size', 11).attr('fill', bkgTickColor));
  // // X axis
  // graph
  //   .append('g')
  //   .attr('transform', `translate(0, ${graphSpace.yScale.range()[0]})`)
  //   .call((g) => xAxis(g))
  //   .call((g) => g.select('.domain').attr('stroke', '#374151'))
  //   .call((g) => g.selectAll('.tick line').attr('stroke', '#374151'))
  //   .call((g) => g.selectAll('.tick text').attr('font-size', 11));

  // Y axis
  graph
    .append('g')
    .call((g) => yAxis(g))
    .call((g) => g.select('.domain').attr('stroke', bkgTickColor))
    .call((g) => g.selectAll('.tick line').attr('stroke', bkgTickColor))
    .call((g) => g.selectAll('.tick text').attr('font-size', 11).attr('fill', bkgTickColor));

  // X-axis label
  graph
    .append('text')
    .attr('x', plotWidth / 2)
    .attr('y', plotHeight + 40)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('font-weight', 'bold')
    .attr('fill', bkgTickColor)
    .text('Size');

  // Y-axis label
  graph
    .append('text')
    .attr('transform', `translate(${-40}, ${plotHeight/2}) rotate(-90)`)
    .attr('text-anchor', 'middle')
    .attr('font-size', 12)
    .attr('font-weight', 'bold')
    .attr('fill', bkgTickColor)
    .text('Speedup vs Scalar');

  // Positive/negative legend
  graph
    .append('text')
    .attr('x', plotWidth * 0.75)
    .attr('y', -8)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', handVecColor)
    .text('Hand Vectorized');

  graph
    .append('text')
    .attr('x', plotWidth * 0.75)
    .attr('y', graphSpace.yScale.range()[0]+30)
    .attr('text-anchor', 'middle')
    .attr('font-size', 11)
    .attr('fill', autoVecColor)
    .text('Auto Vectorized');

  const handLine = d3
    .line<{ size: number; hand: number }>()
    .x((d) => graphSpace.xScale(d.size))
    .y((d) => graphSpace.yScale(d.hand))
    .curve(d3.curveCardinal);

    // curveMonotoneX

  const autoLine = d3
    .line<{ size: number; auto: number }>()
    .x((d) => graphSpace.xScale(d.size))
    .y((d) => graphSpace.yScale(d.auto))
    .curve(d3.curveMonotoneX);

  graph
    .append('path')
    .datum(points.map((p) => ({ size: p.size, hand: p.hand })))
    .attr('fill', 'none')
    .attr('stroke', handVecColor)
    .attr('stroke-width', 2.5)
    .attr('d', handLine);

  graph
    .append('path')
    .datum(points.map((p) => ({ size: p.size, auto: p.auto })))
    .attr('fill', 'none')
    .attr('stroke', autoVecColor)
    .attr('stroke-width', 2.5)
    .attr('d', autoLine);

  // Points
  graph
    .append('g')
    .selectAll('circle.hand-point')
    .data(points)
    .join('circle')
    .attr('class', 'hand-point')
    .attr('cx', (d) => graphSpace.xScale(d.size))
    .attr('cy', (d) => graphSpace.yScale(d.hand))
    .attr('r', (d) => (d.size === selectSize)? 6 : 4)
    .attr('fill', handVecColor);

  graph
    .append('g')
    .selectAll('circle.auto-point')
    .data(points)
    .join('circle')
    .attr('class', 'auto-point')
    .attr('cx', (d) => graphSpace.xScale(d.size))
    .attr('cy', (d) => graphSpace.yScale(d.auto))
    .attr('r', (d) => (d.size === selectSize)? 6 : 4)
    .attr('fill', autoVecColor);



  graph
    .append('line')
    .attr('class', 'mouse-guide')
    .attr('y1', graphSpace.yScale.range()[0])
    .attr('y2', graphSpace.yScale.range()[1])
    .attr('x1', graphSpace.xScale(selectSize))
    .attr('x2', graphSpace.xScale(selectSize))
    .attr('stroke', bkgTickColor)
    .attr('stroke-width', 1.5);


  svgSel
    .on('mousemove.range-guide', (event) => {
      if (event.buttons !== 0) return;
      const plotNode = graph.node();
      if (!plotNode) return;

      const [mouseX] = d3.pointer(event, plotNode);
      const x = graphSpace.xScale.invert(mouseX);
      const closest = getClosestPoint(x);


      if (closest === null) {
        setToolTip(null);
      } else {
        setToolTip({
          size: closest.size,
          handV: closest.hand,
          autoV: closest.auto,
        });
      }
    });

  const snapRangeToPoints = (range: [number, number]): [number, number] => {
    const lower = getClosestPoint(range[0]);
    const upper = getClosestPoint(range[1]);
    return [lower?.size ?? range[0], upper?.size ?? range[1]];
  };

  const getRangeTooltip = (range: [number, number]): string | null => {
    const [lower, upper] = [Math.min(...range), Math.max(...range)];
    const selectedPoints = points.filter((point) => point.size >= lower && point.size <= upper);
    if (selectedPoints.length === 0) return null;

    const averageHand = d3.mean(selectedPoints, (point) => point.hand);
    const averageAuto = d3.mean(selectedPoints, (point) => point.auto);
    if (averageHand === undefined || averageAuto === undefined) return null;

    return `Average performance for sizes ${lower.toLocaleString()}-${upper.toLocaleString()}: Hand ${averageHand.toFixed(2)}x; Auto ${averageAuto.toFixed(2)}x`;
  };

  const updateRangeTooltip = (range: [number, number]) => {
    const selection = brushGroup.select<SVGRectElement>('.selection');
    selection.selectAll('title').remove();

    const tooltip = getRangeTooltip(range);
    if (tooltip) selection.append('title').text(tooltip);
  };

  let isSnapping = false;

  const brush = d3.brushX()
    .filter((event) => event.type !== 'wheel' && (event.button === undefined || event.button === 0))
    .extent([[0, 0], [plotWidth, plotHeight]])
    .on('brush', (event) => {
      if (!event.sourceEvent || isSnapping) return;
      if (!event.selection) {
        onRangePreview?.(null);
        return;
      }

      const [rawX0, rawX1] = event.selection as [number, number];
      const lower = getClosestPoint(graphSpace.xScale.invert(rawX0));
      const upper = getClosestPoint(graphSpace.xScale.invert(rawX1));
      if (!lower || !upper) return;

      const range: [number, number] = [lower.size, upper.size];
      onRangePreview?.(range);
      updateRangeTooltip(range);

      const snappedSelection: [number, number] = [
        graphSpace.xScale(lower.size),
        graphSpace.xScale(upper.size),
      ];

      if (Math.abs(snappedSelection[0] - rawX0) > 0.5 || Math.abs(snappedSelection[1] - rawX1) > 0.5) {
        isSnapping = true;
        brush.move(brushGroup, snappedSelection);
        isSnapping = false;
      }
    })
    .on('end', (event) => {
      if (!event.sourceEvent) return;

      const sourceEvent = event.sourceEvent as MouseEvent;
      if (sourceEvent.button !== 0) return;

      if (!event.selection) {
        brush.move(brushGroup, null);
        onRangeChange?.(null);
        return;
      }

      const [x0, x1] = event.selection as [number, number];
      if (Math.abs(x1 - x0) < 1) {
        brush.move(brushGroup, null);
        onRangeChange?.(null);
        return;
      }

      const range = snapRangeToPoints([
        graphSpace.xScale.invert(x0),
        graphSpace.xScale.invert(x1),
      ]);
      updateRangeTooltip(range);
      onRangeChange?.(range);
    })
    ;

  const brushGroup = graph.append('g')
    .attr('class', 'brush')
    .call(brush);

  if (selectedRange && points.length > 0) {
    const snappedRange = snapRangeToPoints(selectedRange);
    brush.move(brushGroup, [
      graphSpace.xScale(snappedRange[0]),
      graphSpace.xScale(snappedRange[1]),
    ]);
    updateRangeTooltip(snappedRange);
  }
}
