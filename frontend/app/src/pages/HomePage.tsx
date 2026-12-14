import { For, type Component } from 'solid-js';
import {
  Button,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Stack,
  StatusMark,
  Typography,
  StatCard,
  StatGrid,
} from '@eywaria-libs/ui-library';
import {
  PageHeader,
  PageStack,
  RecordTable,
  SectionHeader,
  type RecordTableColumn,
} from '@eywaria-libs/ui-prebuilt/patterns';
import { spaCoreAPI, type ChecklistItem, type Workstream } from '@eywaria-tpl-svc/frontend-core';
import { statusLabel, statusTone } from '../statusPresentation.js';
import { ServiceStatusCard } from '../service/ServiceStatusCard.jsx';

const workstreamColumns: readonly RecordTableColumn<Workstream>[] = [
  { id: 'name', header: 'Workstream', identity: true, cell: (row) => row.name },
  { id: 'owner', header: 'Owner', cell: (row) => row.owner },
  {
    id: 'status',
    header: 'Status',
    cell: (row) => <StatusMark tone={statusTone(row.status)} label={statusLabel(row.status)} />,
  },
  {
    id: 'progress',
    header: 'Progress',
    cell: (row) => (
      <Stack spacing={0.5} sx={{ minWidth: 140 }}>
        <LinearProgress variant="determinate" value={row.progress} />
        <Typography variant="caption" color="textSecondary">
          {row.progress}% · {row.nextStep}
        </Typography>
      </Stack>
    ),
  },
];

const checklistColumns: readonly RecordTableColumn<ChecklistItem>[] = [
  { id: 'label', header: 'Gate', identity: true, cell: (row) => row.label },
  { id: 'detail', header: 'What it covers', cell: (row) => row.detail },
  {
    id: 'state',
    header: 'State',
    cell: (row) => (
      <StatusMark
        tone={row.completed ? 'success' : 'warning'}
        label={row.completed ? 'Done' : 'Open'}
      />
    ),
  },
];

/**
 * The workspace overview.
 *
 * Every surface on this page is a public export from the Eywaria UI system; the
 * page owns the product's data and the words, not the components.
 */
const HomePage: Component = () => {
  const summary = spaCoreAPI.getAppSummary();

  return (
    <PageStack>
      <PageHeader
        title={summary.name}
        description={summary.description}
        actions={
          <Stack direction="row" spacing={1}>
            <Button variant="contained">{summary.primaryAction}</Button>
            <Button variant="outlined">{summary.secondaryAction}</Button>
          </Stack>
        }
      />

      {/* The one block on this page that crosses the scope seam: everything
          else is rendered from this scope's own core. */}
      <ServiceStatusCard />

      <StatGrid>
        <For each={spaCoreAPI.listMetrics()}>
          {(metric) => (
            <Grid item xs={12} sm={6} md={3}>
              <StatCard label={metric.label} value={metric.value} description={metric.trend} />
            </Grid>
          )}
        </For>
      </StatGrid>

      <Card variant="outlined">
        <CardContent>
          <SectionHeader
            title="Active workstreams"
            subtitle="Capability modules that can be removed or replaced."
          />
          <RecordTable
            caption="Active workstreams"
            columns={workstreamColumns}
            rows={spaCoreAPI.listWorkstreams()}
          />
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <SectionHeader
            title="Release checklist"
            subtitle="First checks a generated app should expose."
          />
          <RecordTable
            caption="Release checklist"
            columns={checklistColumns}
            rows={spaCoreAPI.listChecklist()}
          />
        </CardContent>
      </Card>
    </PageStack>
  );
};

export default HomePage;
