import { EmployeeModel } from "./EmployeeModel";
import { OrganizationError } from "./OrganizationError";
import { Designation } from "./types/Designation";
import {
  EmployeeData,
  EmployeeId,
  EmployeeInput,
  EmployeeUpdate,
  NonCeoDesignation,
  REPORTING_HIERARCHY
} from "./types/EmployeeTypes";

/**
 * Provides organization management operations.
 * Responsible for creating, reading, updating, deleting, maintaining reporting relationships and validating organization rules.
 */
export class OrganizationService {
  /**
   * Stores all employees using their unique employee ID as the key.
   */
  private readonly employees:
    Map<EmployeeId, EmployeeModel> = new Map();

  /**
   * Adds a new employee to the organization.
   *
   * @param input - Employee creation data.
   * @returns Created employee data.
   * @throws OrganizationError If validation fails.
   */
  public addEmployee(
    input: EmployeeInput
  ): EmployeeData {
    this.validateBasicInput(input);

    if (this.employees.has(input.id)) {
      throw new OrganizationError(
        `Employee ID '${input.id}' already exists.`
      );
    }

    this.validateEmployeeCreation(input);

    const employee: EmployeeModel =
      new EmployeeModel(input);

    this.employees.set(
      employee.id,
      employee
    );

    if (employee.reportsTo !== undefined) {
      this.addReporteeToSupervisor(
        employee.reportsTo,
        employee.id
      );
    }

    return employee.toData();
  }

  /**
   * Retrieves an employee by ID.
   *
   * @param id - Employee ID.
   * @returns Employee data.
   * @throws OrganizationError If employee does not exist.
   */
  public getEmployee(
    id: EmployeeId
  ): EmployeeData {
    const employee: EmployeeModel =
      this.getEmployeeModel(id);

    return employee.toData();
  }

  /**
   * Retrieves all employees.
   *
   * @returns List of employee data.
   */
  public getAllEmployees(): EmployeeData[] {
    return [...this.employees.values()].map(
      (employee: EmployeeModel): EmployeeData =>
        employee.toData()
    );
  }

  /**
   * Updates an existing employee.
   *
   * @param id - Employee ID.
   * @param update - Employee properties to update.
   * 
   * @returns Updated employee data.
   * @throws OrganizationError If employee does not exist
   * or update violates a business rule.
   */
  public updateEmployee(
    id: EmployeeId,
    update: EmployeeUpdate
  ): EmployeeData {
    const employee: EmployeeModel =
      this.getEmployeeModel(id);

    this.validateUpdate(update);

    const newDesignation: Designation =
      update.designation ??
      employee.designation;

    const newReportsTo: EmployeeId | undefined =
      update.reportsTo === undefined
        ? employee.reportsTo
        : update.reportsTo ?? undefined;

    this.validateDesignationChange(
      employee,
      newDesignation,
      newReportsTo
    );

    if (newDesignation !== Designation.CEO) {
      this.validateReportingRelationship(
        id,
        newDesignation,
        newReportsTo
      );
    }

    const oldReportsTo: EmployeeId | undefined =
      employee.reportsTo;

    if (
      oldReportsTo !== undefined &&
      oldReportsTo !== newReportsTo
    ) {
      this.removeReporteeFromSupervisor(
        oldReportsTo,
        employee.id
      );
    }

    employee.update(update);

    /*
     * Add the employee to the new supervisor's reportees list.
     */
    if (
      newReportsTo !== undefined &&
      oldReportsTo !== newReportsTo
    ) {
      this.addReporteeToSupervisor(
        newReportsTo,
        employee.id
      );
    }

    return employee.toData();
  }

  /**
   * Deletes an employee.
   *
   * Employees with reportees cannot be deleted because
   * that would create orphaned employees.
   *
   * @param id - Employee ID.
   * @throws OrganizationError If employee does not exist
   * or has reportees.
   */
  public deleteEmployee(
    id: EmployeeId
  ): void {
    const employee: EmployeeModel =
      this.getEmployeeModel(id);

    const reportees: readonly EmployeeId[] =
      employee.getReportees();

    if (reportees.length > 0) {
      throw new OrganizationError(
        `Employee '${id}' cannot be deleted because they have reportees: ${reportees.join(", ")}.`
      );
    }

    if (employee.reportsTo !== undefined) {
      this.removeReporteeFromSupervisor(
        employee.reportsTo,
        employee.id
      );
    }

    this.employees.delete(id);
  }

  /**
   * Finds an employee model by ID.
   *
   * @param id - Employee ID.
   * @returns Existing employee model.
   * @throws OrganizationError If employee does not exist.
   */
  private getEmployeeModel(
    id: EmployeeId
  ): EmployeeModel {
    const employee:
      | EmployeeModel
      | undefined =
      this.employees.get(id);

    if (employee === undefined) {
      throw new OrganizationError(
        `Employee with ID '${id}' was not found.`
      );
    }

    return employee;
  }

  /**
   * Validates common employee input fields.
   *
   * @param input - Employee creation data.
   * @throws OrganizationError If validation fails.
   */
  private validateBasicInput(
    input: EmployeeInput
  ): void {
    if (input.name.trim() === "") {
      throw new OrganizationError(
        "Employee name is required."
      );
    }

    if (!this.isValidDate(input.dateOfBirth)) {
      throw new OrganizationError(
        "dateOfBirth must be in valid mm/dd/yyyy format."
      );
    }
  }

  /**
   * Validates rules that apply when creating an employee.
   *
   * @param input - Employee creation data.
   * @throws OrganizationError If a business rule is violated.
   */
  private validateEmployeeCreation(
    input: EmployeeInput
  ): void {
    switch (input.designation) {
      case Designation.CEO:
        this.validateCeoCreation(input);
        return;

      case Designation.ENGINEER:
      case Designation.LEAD:
      case Designation.MANAGER:
      case Designation.DIRECTOR:
        this.validateReportingRelationship(
          input.id,
          input.designation,
          input.reportsTo
        );
        return;
      default: const _exhaustiveCheck: never = input; 
        return _exhaustiveCheck; 
    }
  }

  /**
   * Validates CEO creation.
   * Only one CEO is allowed and a CEO cannot
   * report to another employee.
   *
   * @param input - CEO creation data.
   * @throws OrganizationError If CEO rules are violated.
   */
  private validateCeoCreation(
    input: Extract<
      EmployeeInput,
      { designation: Designation.CEO }
    >
  ): void {
    if (this.findCeo() !== undefined) {
      throw new OrganizationError(
        "Only one CEO is allowed in the organization."
      );
    }

    if (input.reportsTo !== undefined) {
      throw new OrganizationError(
        "CEO cannot report to another employee."
      );
    }
  }

  /**
   * Validates an employee's reporting relationship.
   *
   * @param employeeId - Employee being validated.
   * @param designation - Employee designation.
   * @param reportsTo - Parent employee ID.
   * @throws OrganizationError If relationship is invalid.
   */
  private validateReportingRelationship(
    employeeId: EmployeeId,
    designation: NonCeoDesignation,
    reportsTo: EmployeeId | undefined
  ): void {
    if (reportsTo === undefined) {
      throw new OrganizationError(
        `${designation} '${employeeId}' must have a reportsTo employee.`
      );
    }

    if (employeeId === reportsTo) {
      throw new OrganizationError(
        "An employee cannot report to themselves."
      );
    }

    const supervisor:
      | EmployeeModel
      | undefined =
      this.employees.get(reportsTo);

    if (supervisor === undefined) {
      throw new OrganizationError(
        `reportsTo employee '${reportsTo}' does not exist.`
      );
    }

    const expectedParent: Designation =
      REPORTING_HIERARCHY[designation];

    if (supervisor.designation !== expectedParent) {
      throw new OrganizationError(
        `${designation} must report to a ${expectedParent}.`
      );
    }
  }

  /**
   * Validates employee update data.
   *
   * @param update - Employee update data.
   * @throws OrganizationError If update data is invalid.
   */
  private validateUpdate(
    update: EmployeeUpdate
  ): void {
    if (
      update.name !== undefined &&
      update.name.trim() === ""
    ) {
      throw new OrganizationError(
        "Employee name cannot be empty."
      );
    }

    if (
      update.dateOfBirth !== undefined &&
      !this.isValidDate(update.dateOfBirth)
    ) {
      throw new OrganizationError(
        "dateOfBirth must be in valid mm/dd/yyyy format."
      );
    }

    if (
      update.designation !== undefined &&
      !Object.values(Designation).includes(
        update.designation
      )
    ) {
      throw new OrganizationError(
        "Invalid employee designation."
      );
    }
  }

  /**
   * Validates designation changes and their impact
   * on existing reporting relationships.
   *
   * @param employee - Employee being updated.
   * @param newDesignation - New designation.
   * @param newReportsTo - New parent employee ID.
   * @throws OrganizationError If designation change is invalid.
   */
  private validateDesignationChange(
    employee: EmployeeModel,
    newDesignation: Designation,
    newReportsTo: EmployeeId | undefined
  ): void {
    const reportees: readonly EmployeeId[] =
      employee.getReportees();

    if (
      newDesignation === Designation.ENGINEER &&
      reportees.length > 0
    ) {
      throw new OrganizationError(
        "Engineer cannot have reportees."
      );
    }

    if (
      newDesignation === Designation.CEO &&
      newReportsTo !== undefined
    ) {
      throw new OrganizationError(
        "CEO cannot report to another employee."
      );
    }

    if (
      newDesignation === Designation.CEO &&
      this.findCeoIdExcept(employee.id) !== undefined
    ) {
      throw new OrganizationError(
        "Only one CEO is allowed in the organization."
      );
    }

    if (
      newDesignation !== employee.designation &&
      reportees.length > 0
    ) {
      for (const reporteeId of reportees) {
        const reportee: EmployeeModel =
          this.getEmployeeModel(reporteeId);

        const expectedParent: Designation =
          REPORTING_HIERARCHY[
            reportee.designation as NonCeoDesignation
          ];

        if (newDesignation !== expectedParent) {
          throw new OrganizationError(
            `Employee '${employee.id}' cannot change designation because '${reportee.id}' reports to them.`
          );
        }
      }
    }
  }

  /**
   * Adds an employee to a supervisor's reportee list.
   *
   * @param supervisorId - Supervisor employee ID.
   * @param employeeId - Reportee employee ID.
   * @throws OrganizationError If the supervisor is invalid.
   */
  private addReporteeToSupervisor(
    supervisorId: EmployeeId,
    employeeId: EmployeeId
  ): void {
    const supervisor: EmployeeModel =
      this.getEmployeeModel(supervisorId);

    if (
      supervisor.designation ===
      Designation.ENGINEER
    ) {
      throw new OrganizationError(
        "Engineer cannot have reportees."
      );
    }

    supervisor.addReportee(employeeId);
  }

  /**
   * Removes an employee from a supervisor's reportee list.
   *
   * @param supervisorId - Supervisor employee ID.
   * @param employeeId - Employee ID to remove.
   */
  private removeReporteeFromSupervisor(
    supervisorId: EmployeeId,
    employeeId: EmployeeId
  ): void {
    const supervisor:
      | EmployeeModel
      | undefined =
      this.employees.get(supervisorId);

    supervisor?.removeReportee(employeeId);
  }

  /**
   * Finds the organization's CEO.
   *
   * @returns CEO if one exists, otherwise undefined.
   */
  private findCeo():
    | EmployeeModel
    | undefined {
    return [...this.employees.values()].find(
      (employee: EmployeeModel): boolean =>
        employee.designation === Designation.CEO
    );
  }

  /**
   * Finds a CEO while excluding a specific employee.
   *
   * @param employeeId - Employee ID to exclude.
   * @returns CEO ID if one exists.
   */
  private findCeoIdExcept(
    employeeId: EmployeeId
  ): EmployeeId | undefined {
    return [...this.employees.values()].find(
      (employee: EmployeeModel): boolean =>
        employee.designation === Designation.CEO &&
        employee.id !== employeeId
    )?.id;
  }

  /**
   * Validates a date in mm/dd/yyyy format.
   *
   * @param value - Date value to validate.
   * @returns True when the date is valid.
   */
  private isValidDate(
    value: string
  ): boolean {
    const match:
      | RegExpExecArray
      | null =
      /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);

    if (match === null) {
      return false;
    }

    const month: number =
      Number(match[1]);

    const day: number =
      Number(match[2]);

    const year: number =
      Number(match[3]);

    if (
      month < 1 ||
      month > 12 ||
      day < 1 ||
      year < 1900
    ) {
      return false;
    }

    const date: Date =
      new Date(
        year,
        month - 1,
        day
      );

    return (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    );
  }
}