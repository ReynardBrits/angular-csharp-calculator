# Angular Calculator

A calculator built with Angular and TypeScript. A C# REST API handles the arithmetic, and Angular handles the keypad, display, memory and history.

## Features

- Addition, subtraction, multiplication and division with decimal input
- An eight-digit display and support for longer results
- Memory controls: **M+**, **M−** and **Recall**
- **CE** clears the current entry. **AC** resets the current calculation.
- Click a result in **Show history** to use it again.
- Chained calculations run from left to right.
- Error messages for problems such as division by zero

Memory and history reset when you refresh the page.

## Run locally

You’ll need the **.NET 10 SDK** and **Node.js 24 with npm**. Open two terminals in the main project folder.

**Terminal 1 — C# API**

```powershell
cd Calculator.Api
dotnet run
```

**Terminal 2 — Angular**

```powershell
cd calculator-ui
npm.cmd ci
npm.cmd start -- --proxy-config proxy.conf.json
```

Open [http://localhost:4200](http://localhost:4200).

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `0–9` and `.` | Enter a number |
| `+`, `-`, `*`, `/` | Choose an operator |
| `=` or `Enter` | Calculate |
| `Backspace` | Delete the last character |
| `Delete` | Clear the current entry |
| `Esc` | Reset the current calculation |

When a button has focus, `Enter` activates that button. You can always use `=` to calculate.

## API example

Send a `POST` request to `/api/calculate` with:

```json
{ "left": "1.25", "right": "0.5", "operator": "+" }
```

The API returns `{"result":"1.75"}`. More examples are in [Calculator.Api.http](Calculator.Api/Calculator.Api.http).