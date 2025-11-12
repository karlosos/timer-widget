import type { Meta, StoryObj } from "@storybook/react";

import { Timer } from "./timer";

const meta = {
  title: "Example/Timer",
  component: Timer,
  parameters: {
    layout: "centered",
  },
} satisfies Meta<typeof Timer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: {
    hours: "01",
    minutes: "59",
    seconds: "49",
    on1hClicked: () => undefined,
    on5mClicked: () => undefined,
    on1mClicked: () => undefined,
    on5sClicked: () => undefined,
    onCustomClicked: () => undefined,
    onResetClicked: () => undefined,
    onStartClicked: () => undefined,
    onStartLongClicked: () => undefined,
  },
};
