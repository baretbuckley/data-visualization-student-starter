import type { ComponentType } from 'react';
import { ResponsivePseudoScatterPlot } from './week-01/ResponsivePseudoScatterPlot';
import { LoadingAndSummarizingData } from './week-02/LoadingAndSumarizingData';
import { FirstVisualization } from './week-03/FirstVisualization';
import { RevisedVisualization } from './week-04/RevisedVis';
import { InteractiveVis } from './week-05/InteractiveVis';
import { project } from './project/project';
import { radialFlame } from './week-7/radialFlameGraph';
import { ProjectIteration } from './week-08/project';
import { ProjectAddedInteraction } from './week-10/project';
import { ProjectSecondAddedInteraction } from './week-11/project';
import { App as Week12Project } from './week-12/App.jsx';
import { week13ProjectStage } from './week-13/project';
import { finalDraft } from './week-14/project.js';

export interface Assignment {
  id: string;
  name: string;
  component: ComponentType;
}

export const assignments: Assignment[] = [
  {
    id: '1',
    name: 'Week 1',
    component: ResponsivePseudoScatterPlot,
  },
  {
    id: '2',
    name: 'Week 2',
    component: LoadingAndSummarizingData,
  },
  {
    id: '3',
    name: 'Week 3',
    component: FirstVisualization,
  },
  {
    id: '4',
    name: 'Week 4',
    component: RevisedVisualization,
  },
  {
    id: '5',
    name: 'Week 5',
    component: InteractiveVis,
  },
  {
    id: '6',
    name: 'Project Draft',
    component: project,
  },
  {
    id: '7',
    name: 'Week 7',
    component: radialFlame,
  },
  {
    id: '8',
    name: 'Week 8',
    component: ProjectIteration,
  },
  {
    id: '10',
    name: 'Week 10',
    component: ProjectAddedInteraction,
  },
  {
    id: '11',
    name: 'Week 11',
    component: ProjectSecondAddedInteraction,
  },
  {
    id: '12',
    name: 'Week 12',
    component: Week12Project,
  },
  {
    id: '13',
    name: 'Week 13',
    component: week13ProjectStage,
  },
  {
    id: '14',
    name: 'Week 14',
    component: finalDraft,
  },
  {
    id: '15',
    name: 'Final Project',
    component: finalDraft,
  }
];

export const assignmentsMap = new Map(assignments.map((ex) => [ex.id, ex]));

export const defaultAssignment = '1';
