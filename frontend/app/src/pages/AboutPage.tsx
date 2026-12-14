import type { Component } from 'solid-js';
import { Card, CardContent } from '@eywaria-libs/ui-library';
import {
  FeatureGrid,
  PageHeader,
  PageStack,
  SectionHeader,
  type FeatureItem,
} from '@eywaria-libs/ui-prebuilt/patterns';

const packageBoundaries: FeatureItem[] = [
  {
    title: 'packages/app',
    description:
      'The browser entry: the composite built from ui-prebuilt, the product routes, and the pages.',
  },
  {
    title: 'packages/core',
    description:
      'UI-free schemas, sample contracts, and the one exported core API instance the app calls.',
  },
  {
    title: 'packages/eywarian',
    description: 'The code-level Eywaria definition and the API proxy that exposes core to it.',
  },
  {
    title: 'packages/client',
    description: 'Transport, connection lifecycle, and registration of the supplied definition.',
  },
  {
    title: 'packages/test',
    description: 'Every test file in the workspace; no production package ships its own.',
  },
];

const AboutPage: Component = () => (
  <PageStack>
    <PageHeader
      title="Built as an Eywaria-ready monorepo"
      description="The template starts as a working app, but every capability is deliberately separated so product teams can remove slices without untangling the shell."
    />
    <Card variant="outlined">
      <CardContent>
        <SectionHeader title="Package boundaries" subtitle="What each package is allowed to own." />
        <FeatureGrid features={packageBoundaries} columns={3} />
      </CardContent>
    </Card>
  </PageStack>
);

export default AboutPage;
