import { Designation } from "./types/Designation";
import {
  EmployeeData,
  EmployeeId,
  EmployeeInput,
  EmployeeUpdate
} from "./types/EmployeeTypes";

/**
 * Represents an employee in the organization.
 * This class is responsible for storing employee state and
 * providing controlled operations for modifying that state.
 *
 */
export class EmployeeModel {
  public name: string;
  public readonly id: EmployeeId;
  public dateOfBirth: string;
  public designation: Designation;
  public reportsTo?: EmployeeId;
  private readonly reportees: EmployeeId[] = [];

  /**
   * Creates an EmployeeModel.
   *
   * @param input - Employee creation data.
   */
  public constructor(input: EmployeeInput) {
    this.name = input.name;
    this.id = input.id;
    this.dateOfBirth = input.dateOfBirth;
    this.designation = input.designation;
    this.reportsTo = input.reportsTo;
  }

  /**
   * Returns current employee's reportees as a readonly array.
   *
   * @returns Readonly list of reportee IDs.
   */
  public getReportees(): readonly EmployeeId[] {
    return this.reportees;
  }

  /**
   * Adds an employee to the reportees list.
   *
   * @param employeeId - ID of the employee being added.
   */
  public addReportee(employeeId: EmployeeId): void {
    if (!this.reportees.includes(employeeId)) {
      this.reportees.push(employeeId);
    }
  }

  /**
   * Removes an employee from the reportees list.
   *
   * @param employeeId - ID of the employee being removed.
   */
  public removeReportee(employeeId: EmployeeId): void {
    const index: number =
      this.reportees.indexOf(employeeId);

    if (index >= 0) {
      this.reportees.splice(index, 1);
    }
  }

  /**
   * Updates mutable employee properties.
    *
   * @param update - Employee properties to update.
   */
  public update(update: EmployeeUpdate): void {
    if (update.name !== undefined) {
      this.name = update.name;
    }

    if (update.dateOfBirth !== undefined) {
      this.dateOfBirth = update.dateOfBirth;
    }

    if (update.designation !== undefined) {
      this.designation = update.designation;
    }

    if ("reportsTo" in update) {
      this.reportsTo =
        update.reportsTo ?? undefined;
    }
  }

  /**
   * Converts the model into a readonly data representation.
   *
   * @returns Employee data.
   */
  public toData(): EmployeeData {
    return {
      name: this.name,
      id: this.id,
      dateOfBirth: this.dateOfBirth,
      designation: this.designation,
      reportsTo: this.reportsTo,
      reportees: [...this.reportees]
    };
  }
}