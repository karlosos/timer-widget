import { render, screen } from "@testing-library/react"
import { App } from "./app"

describe('app', () => {
    test('render', () => {
        render(<App />)
        expect(screen.getByText("ST/SP")).toBeInTheDocument()
    })
})