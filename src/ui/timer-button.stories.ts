import type { Meta, StoryObj } from "@storybook/react";

import { TimerButton } from "./timer-button";

const meta = {
  title: "Example/TimerButton",
  component: TimerButton,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof TimerButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    label: "1H"
  },
};

export const Wide: Story = {
  args: {
    label: "ST/SP",
    wide: true,
  },
};
