import { Designation } from "./Designation";

/**
 * Represents a unique employee identifier.
 */
export type EmployeeId = `E${string}`;

/**
 * Represents the common properties shared by every employee.
 */
export interface BaseEmployeeInput {
  name: string;
  id: EmployeeId;
  dateOfBirth: string;
}

/**
 * Represents an Engineer employee.
 */
export interface EngineerInput extends BaseEmployeeInput {
  designation: Designation.ENGINEER;
  reportsTo: EmployeeId;
}

/**
 * Represents a Lead employee.
 */
export interface LeadInput extends BaseEmployeeInput {
  designation: Designation.LEAD;
  reportsTo: EmployeeId;
}

/**
 * Represents a Manager employee.
 */
export interface ManagerInput extends BaseEmployeeInput {
  designation: Designation.MANAGER;
  reportsTo: EmployeeId;
}

/**
 * Represents a Director employee.
 */
export interface DirectorInput extends BaseEmployeeInput {
  designation: Designation.DIRECTOR;
  reportsTo: EmployeeId;
}

/**
 * Represents a CEO employee.
 */
export interface CeoInput extends BaseEmployeeInput {
  designation: Designation.CEO;
  reportsTo?: never; // `never` ensures that reportsTo should never be supplied for a CEO.
}

/**
 * Represents valid employee creation input.
 */
export type EmployeeInput =
  | EngineerInput
  | LeadInput
  | ManagerInput
  | DirectorInput
  | CeoInput;

/**
 * Represents the properties that can be updated.
 */
export type EmployeeUpdate = Partial<
  Pick<
    BaseEmployeeInput,
    "name" | "dateOfBirth"
  >
> & {
  designation?: Designation;
  reportsTo?: EmployeeId | null;
};

/**
 * Represents the designations that can have a parent.
 */
export type NonCeoDesignation = Exclude<
  Designation,
  Designation.CEO
>;

/**
 * Represents the fields that can be updated.
 */
export type EditableEmployeeField =
  keyof EmployeeUpdate;

/**
 * Represents the employee data returned by the organization service.
 */
export interface EmployeeData {
  name: string;
  id: EmployeeId;
  dateOfBirth: string;
  designation: Designation;
  reportsTo?: EmployeeId;
  reportees: EmployeeId[];
}

/**
 * Map for the reporting hierarchy.
 */
export const REPORTING_HIERARCHY = {
  [Designation.ENGINEER]: Designation.LEAD,
  [Designation.LEAD]: Designation.MANAGER,
  [Designation.MANAGER]: Designation.DIRECTOR,
  [Designation.DIRECTOR]: Designation.CEO
} satisfies Record<
  NonCeoDesignation,
  Designation
>;