# Angular Calculator

A browser calculator built with Angular and TypeScript. The ASP.NET Core API performs the arithmetic using C# `decimal`, and Angular handles the display, memory, and history.

## Features

- Addition, subtraction, multiplication, and division with decimal input.
- A display that fits at least eight digits and uses smaller text for longer values.
- **M+** adds the displayed value to memory, **M−** subtracts it, and **Recall** puts it back on the display.
- **CE** clears the current entry. **AC** also clears the pending operation.
- **Show history** lists successful calculations, newest first. Select a result to load it back onto the display.
- Chained operations run from left to right, like a basic desk calculator.
- Error messages for invalid operations, division by zero, overflow, and an unavailable API.

Memory and history are held in the page and reset when you refresh it.

## Run locally

Install the **.NET 10 SDK** and **Node.js 24.x with npm**. Open two terminals at the repository root.

**Terminal 1 — start the API**

```powershell
cd Calculator.Api
dotnet run
```

The API listens at `http://localhost:5158`. Keep this terminal running.

**Terminal 2 — start Angular**

```powershell
cd calculator-ui
npm.cmd ci
npm.cmd start -- --proxy-config proxy.conf.json
```

Open [http://localhost:4200](http://localhost:4200). On macOS or Linux, use `npm` in place of `npm.cmd`. During local development, Angular's proxy forwards `/api` requests to the C# server. If the API port changes, update the target in [proxy.conf.json](calculator-ui/proxy.conf.json) and restart Angular.

## API example

`POST /api/calculate` takes `left`, `right`, and an `operator` of `+`, `-`, `*`, or `/`.

```json
{ "left": "1.25", "right": "0.5", "operator": "+" }
```

A successful request returns HTTP 200:

```json
{ "result": "1.75" }
```

The result is returned as a string so Angular can display the decimal value without converting it to a JavaScript floating-point number. An operation such as division by zero returns HTTP 400 with an `error` message.

## Quick checks

| Try | Expected result |
| --- | --- |
| `1.25 + .5 =` | `1.75` |
| `8 ÷ 0 =`, then `CE 2 =` | An error, followed by `4` |
| `8 M+ AC 3 M− Recall` on a fresh page | `5` |
| Open **Show history** | Successful calculations appear newest first |
| `8 + 2 + 3=` | Shows `10` after the second `+`, then `13` |
| Calculate `125 × 4 =`, select `500` in history, then press `÷ 2 =` | `250` |