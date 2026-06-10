import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { JourneyStage } from '../../types/journey';
import type { Persona } from '../../types/persona';
import { useJourneyStore } from '../../store';

interface EmotionCurveProps {
  stages: JourneyStage[];
  personas?: Persona[];
  width?: number;
  height?: number;
  onScoreChange?: (stageId: string, score: number) => void;
}

const EMOTION_LABELS: Record<number, string> = {
  '-3': '非常沮丧',
  '-2': '失望',
  '-1': '不满',
  '0': '中性',
  '1': '满意',
  '2': '愉悦',
  '3': '非常惊喜',
};

export const EmotionCurve: React.FC<EmotionCurveProps> = ({
  stages,
  personas = [],
  width = 900,
  height = 280,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const store = useJourneyStore();
  const journey = store.getCurrentJourney();
  const sortedStages = [...stages].sort((a, b) => a.order - b.order);

  useEffect(() => {
    if (!svgRef.current || sortedStages.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 40, right: 40, bottom: 50, left: 50 };
    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const x = d3.scalePoint()
      .domain(sortedStages.map((s) => s.id))
      .range([0, innerW])
      .padding(0.3);

    const y = d3.scaleLinear()
      .domain([-3.5, 3.5])
      .range([innerH, 0]);

    const axisX = d3.axisBottom(x).tickFormat((d) => {
      const s = sortedStages.find((st) => st.id === d);
      return s ? s.name : '';
    });
    const axisY = d3.axisLeft(y).ticks(7).tickFormat((d) => {
      const n = Number(d);
      if (n === 0) return '中性';
      if (n === 3) return '+++';
      if (n === 2) return '++';
      if (n === 1) return '+';
      if (n === -1) return '-';
      if (n === -2) return '--';
      if (n === -3) return '---';
      return '';
    });

    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(axisX)
      .selectAll('text')
      .attr('font-size', '11px')
      .attr('fill', '#64748b');

    g.append('g')
      .call(axisY)
      .selectAll('text')
      .attr('font-size', '10px')
      .attr('fill', '#94a3b8');

    g.append('line')
      .attr('x1', 0)
      .attr('x2', innerW)
      .attr('y1', y(0))
      .attr('y2', y(0))
      .attr('stroke', '#cbd5e1')
      .attr('stroke-dasharray', '4 4');

    const colorForScore = (val: number) => {
      if (val >= 2) return '#22c55e';
      if (val >= 1) return '#84cc16';
      if (val === 0) return '#f59e0b';
      if (val >= -1) return '#fb923c';
      return '#ef4444';
    };

    const line = d3.line<JourneyStage>()
      .x((d) => x(d.id) ?? 0)
      .y((d) => y(d.emotion.value))
      .curve(d3.curveMonotoneX);

    const area = d3.area<JourneyStage>()
      .x((d) => x(d.id) ?? 0)
      .y0(y(0))
      .y1((d) => y(d.emotion.value))
      .curve(d3.curveMonotoneX);

    const gradientId = 'emotion-gradient';
    const defs = svg.append('defs');
    const grad = defs.append('linearGradient')
      .attr('id', gradientId)
      .attr('x1', '0%').attr('x2', '0%')
      .attr('y1', '0%').attr('y2', '100%');
    grad.append('stop').attr('offset', '0%').attr('stop-color', '#6366f1').attr('stop-opacity', 0.4);
    grad.append('stop').attr('offset', '100%').attr('stop-color', '#6366f1').attr('stop-opacity', 0.02);

    g.append('path')
      .datum(sortedStages)
      .attr('fill', `url(#${gradientId})`)
      .attr('d', area as any);

    g.append('path')
      .datum(sortedStages)
      .attr('fill', 'none')
      .attr('stroke', '#6366f1')
      .attr('stroke-width', 2.5)
      .attr('d', line as any);

    const tooltip = d3.select('body').append('div')
      .style('position', 'absolute')
      .style('background', '#1e293b')
      .style('color', 'white')
      .style('padding', '6px 10px')
      .style('border-radius', '6px')
      .style('font-size', '12px')
      .style('pointer-events', 'none')
      .style('opacity', 0)
      .style('z-index', 1000);

    sortedStages.forEach((stage) => {
      const cx = x(stage.id) ?? 0;
      const cy = y(stage.emotion.value);
      const color = colorForScore(stage.emotion.value);

      const gPoint = g.append('g')
        .attr('transform', `translate(${cx},${cy})`)
        .style('cursor', journey ? 'pointer' : 'default');

      gPoint.append('circle')
        .attr('r', stage.emotion.isPeak || stage.emotion.isEnd ? 8 : 5)
        .attr('fill', color)
        .attr('stroke', 'white')
        .attr('stroke-width', 2)
        .attr('class', 'emotion-dot')
        .on('mouseover', function (event) {
          d3.select(this).transition().attr('r', stage.emotion.isPeak || stage.emotion.isEnd ? 10 : 7);
          const lines = [
            `<b>${stage.name}</b>`,
            `情感: ${EMOTION_LABELS[stage.emotion.value] ?? stage.emotion.value}`,
          ];
          if (stage.emotion.isPeak) lines.push('⭐ 峰值体验');
          if (stage.emotion.isEnd) lines.push('🏁 终值体验');
          tooltip.html(lines.join('<br>'))
            .style('left', `${event.pageX + 12}px`)
            .style('top', `${event.pageY - 10}px`)
            .transition().style('opacity', 0.95);
        })
        .on('mousemove', function (event) {
          tooltip.style('left', `${event.pageX + 12}px`).style('top', `${event.pageY - 10}px`);
        })
        .on('mouseout', function () {
          d3.select(this).transition().attr('r', stage.emotion.isPeak || stage.emotion.isEnd ? 8 : 5);
          tooltip.transition().style('opacity', 0);
        })
        .on('click', function () {
          if (!journey) return;
          const current = stage.emotion.value;
          const next = current >= 3 ? -3 : (current + 1) as -3 | -2 | -1 | 0 | 1 | 2 | 3;
          store.setEmotionScore(journey.id, stage.id, { ...stage.emotion, value: next });
        });

      if (stage.emotion.isPeak) {
        gPoint.append('text')
          .attr('text-anchor', 'middle')
          .attr('dy', -14)
          .attr('font-size', '12px')
          .attr('fill', '#f59e0b')
          .text('★ 峰');
      }
      if (stage.emotion.isEnd) {
        gPoint.append('text')
          .attr('text-anchor', 'middle')
          .attr('dy', -14)
          .attr('font-size', '12px')
          .attr('fill', '#6366f1')
          .attr('dx', stage.emotion.isPeak ? 28 : 0)
          .text('🏁 终');
      }
    });

    const legend = g.append('g').attr('transform', `translate(${innerW - 140}, -25)`);
    legend.append('circle').attr('r', 4).attr('fill', '#22c55e').attr('cy', 0);
    legend.append('text').attr('x', 10).attr('y', 4).attr('font-size', '11px').attr('fill', '#64748b').text('正面');
    legend.append('circle').attr('r', 4).attr('fill', '#f59e0b').attr('cy', 0).attr('cx', 60);
    legend.append('text').attr('x', 70).attr('y', 4).attr('font-size', '11px').attr('fill', '#64748b').text('中性');
    legend.append('circle').attr('r', 4).attr('fill', '#ef4444').attr('cy', 0).attr('cx', 110);
    legend.append('text').attr('x', 120).attr('y', 4).attr('font-size', '11px').attr('fill', '#64748b').text('负面');

    return () => {
      tooltip.remove();
    };
  }, [sortedStages, width, height, journey, personas, store]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-slate-700">情感曲线（点击圆点可调整分值）</h3>
        <span className="text-xs text-slate-400">峰终定律标注</span>
      </div>
      <svg ref={svgRef} width={width} height={height} className="overflow-visible" />
    </div>
  );
};
