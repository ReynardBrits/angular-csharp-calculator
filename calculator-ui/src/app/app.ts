import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

type Operator = '+' | '-' | '*' | '/';

@Component({
    selector: 'app-root',
    templateUrl: './app.html',
    styleUrl: './app.css'
})
export class App {
    display = '0';
    firstNumber: string | null = null;
    operator: Operator | null = null;
    errorMessage = '';
    isCalculating = false;
    memory: string | null = null;
    showHistory = false;
    history: { expression: string; result: string }[] = [];

    readonly digits = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0'];

    // After an operator, result, or recall, the next digit starts a fresh entry.
    private replaceDisplay = false;
    private waitingForSecondNumber = false;
    private readonly http = inject(HttpClient);
    private readonly changeDetector = inject(ChangeDetectorRef);

    enterDigit(digit: string): void {
        this.waitingForSecondNumber = false;

        if (this.replaceDisplay || this.display === '0') {
            this.display = digit;
            this.replaceDisplay = false;
            return;
        }

        this.display += digit;
    }

    enterDecimal(): void {
        this.errorMessage = '';
        this.waitingForSecondNumber = false;

        if (this.replaceDisplay) {
            this.display = '0.';
            this.replaceDisplay = false;
            return;
        }

        if (!this.display.includes('.')) {
            this.display += '.';
        }
    }

    async selectOperator(operator: Operator): Promise<void> {
        if (this.isCalculating) {
            return;
        }

        if (this.operator !== null && !this.waitingForSecondNumber) {
            await this.calculate(undefined, operator);
            return;
        }

        this.firstNumber = this.display.replace(/\.$/, '');
        this.operator = operator;
        this.replaceDisplay = true;
        this.waitingForSecondNumber = true;
    }

    clearEntry(): void {
        this.errorMessage = '';
        this.display = '0';
        this.replaceDisplay = false;
        this.waitingForSecondNumber = false;
    }

    clearAll(): void {
        this.clearEntry();
        this.firstNumber = null;
        this.operator = null;
    }

    async calculate(
        memoryOperator?: '+' | '-',
        nextOperator: Operator | null = null
    ): Promise<void> {
        // Memory uses the same API with the stored value as its first operand.
        const left = memoryOperator ? (this.memory ?? '0') : this.firstNumber;
        const operator = memoryOperator ?? this.operator;
        const right = this.display.replace(/\.$/, '');

        if (left === null || operator === null || this.isCalculating) {
            return;
        }

        this.errorMessage = '';
        this.isCalculating = true;

        try {
            const response = await firstValueFrom(
                this.http.post<{ result: string }>('/api/calculate', {
                    left,
                    right,
                    operator
                })
            );

            if (memoryOperator) {
                this.memory = response.result;
                return;
            }

            this.display = response.result;
            this.history.unshift({
                expression: `${left} ${operator} ${right}`,
                result: response.result
            });
            this.firstNumber = nextOperator === null ? null : response.result;
            this.operator = nextOperator;
            this.replaceDisplay = true;
            this.waitingForSecondNumber = nextOperator !== null;
        } catch (error) {
            const apiMessage = error instanceof HttpErrorResponse
                ? error.error?.error
                : undefined;

            this.errorMessage = typeof apiMessage === 'string'
                ? apiMessage
                : 'Could not calculate. Check that the C# API is running.';
        } finally {
            this.isCalculating = false;
            // Refresh the template after the asynchronous response.
            this.changeDetector.markForCheck();
        }
    }

    recallMemory(): void {
        if (this.memory !== null) {
            this.useValue(this.memory);
        }
    }

    useValue(value: string): void {
        this.errorMessage = '';
        this.display = value;
        this.replaceDisplay = true;
        this.waitingForSecondNumber = false;
    }
}
