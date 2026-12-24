export class UndoRedoStack<T> {
  private undoStack: T[] = [];
  private redoStack: T[] = [];

  record(state: T): void {
    this.undoStack.push(state);
    this.redoStack = [];
  }

  undo(currentState: T): T | undefined {
    const previous = this.undoStack.pop();
    if (previous === undefined) return undefined;
    this.redoStack.push(currentState);
    return previous;
  }

  redo(currentState: T): T | undefined {
    const next = this.redoStack.pop();
    if (next === undefined) return undefined;
    this.undoStack.push(currentState);
    return next;
  }
}