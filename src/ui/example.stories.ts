import type { Meta, StoryObj } from '@storybook/react';

import { Example } from './example';

const meta = {
  title: 'Example/Example',
  component: Example,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    primary: true,
    label: 'Button',
  },
};