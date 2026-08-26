import { OrganizationError } from "./OrganizationError";
import { OrganizationService } from "./OrganizationService";
import { Designation } from "./types/Designation";
import {
  EmployeeData,
  EmployeeInput,
  EmployeeUpdate
} from "./types/EmployeeTypes";

/**
 * Represents a function used to execute a demonstration.
 */
type DemoAction = () => void;

/**
 * Organization management service.
 */
const organization:
  OrganizationService =
  new OrganizationService();

/**
 * Executes a demo operation and handles expected
 * organization validation errors.
 *
 * @param title - Demo title.
 * @param action - Operation to execute.
 */
function runDemo(
  title: string,
  action: DemoAction
): void {
  console.log(`\n=== ${title} ===`);

  try {
    action();
  } catch (error: unknown) {
    if (error instanceof OrganizationError) {
      console.error(
        `Error: ${error.message}`
      );
    } else if (error instanceof Error) {
      console.error(
        `Unexpected error: ${error.message}`
      );
    } else {
      console.error(
        "Unexpected error occurred."
      );
    }
  }
}

/**
 * Creates CEO mock data.
 */
const ceoInput = {
  name: "John Smith",
  id: "E001",
  dateOfBirth: "01/15/1970",
  designation: Designation.CEO
} satisfies EmployeeInput;

/**
 * Creates Director mock data.
 */
const directorInput = {
  name: "Sarah Director",
  id: "E002",
  dateOfBirth: "03/20/1978",
  designation: Designation.DIRECTOR,
  reportsTo: "E001"
} satisfies EmployeeInput;

/**
 * Creates Manager mock data.
 */
const managerInput = {
  name: "Mike Manager",
  id: "E003",
  dateOfBirth: "06/12/1982",
  designation: Designation.MANAGER,
  reportsTo: "E002"
} satisfies EmployeeInput;

/**
 * Creates Lead mock data.
 */
const leadInput = {
  name: "Lisa Lead",
  id: "E004",
  dateOfBirth: "08/10/1986",
  designation: Designation.LEAD,
  reportsTo: "E003"
} satisfies EmployeeInput;

/**
 * Creates Engineer mock data.
 */
const engineerInput = {
  name: "David Engineer",
  id: "E005",
  dateOfBirth: "11/25/1992",
  designation: Designation.ENGINEER,
  reportsTo: "E004"
} satisfies EmployeeInput;


// CREATE calls.

runDemo(
  "Create CEO",
  (): void => {
    const employee: EmployeeData =
      organization.addEmployee(
        ceoInput
      );

    console.log(employee);
  }
);

runDemo(
  "Create Director",
  (): void => {
    organization.addEmployee(
      directorInput
    );
  }
);

runDemo(
  "Create Manager",
  (): void => {
    organization.addEmployee(
      managerInput
    );
  }
);

runDemo(
  "Create Lead",
  (): void => {
    organization.addEmployee(
      leadInput
    );
  }
);

runDemo(
  "Create Engineer",
  (): void => {
    organization.addEmployee(
      engineerInput
    );
  }
);


// READ calls.
runDemo(
  "Retrieve All Employees",
  (): void => {
    const employees:
      EmployeeData[] =
      organization.getAllEmployees();

    console.table(employees);
  }
);

runDemo(
  "Retrieve Employee E005",
  (): void => {
    const employee:
      EmployeeData =
      organization.getEmployee("E005");

    console.log(employee);
  }
);

// UPDATE calls.
runDemo(
  "Update Employee E005",
  (): void => {
    const update: EmployeeUpdate = {
      name: "David Updated",
      dateOfBirth: "12/05/1992"
    };

    const employee:
      EmployeeData =
      organization.updateEmployee(
        "E005",
        update
      );

    console.log(employee);
  }
);

 // DUPLICATE ID VALIDATION
runDemo(
  "Reject Duplicate Employee ID",
  (): void => {
    organization.addEmployee({
      name: "Duplicate Employee",
      id: "E005",
      dateOfBirth: "01/01/1990",
      designation: Designation.ENGINEER,
      reportsTo: "E004"
    });
  }
);

// MULTIPLE CEO VALIDATION
runDemo(
  "Reject Multiple CEOs",
  (): void => {
    organization.addEmployee({
      name: "Second CEO",
      id: "E006",
      dateOfBirth: "02/02/1970",
      designation: Designation.CEO
    });
  }
);

// INVALID REPORTING RELATIONSHIP
runDemo(
  "Reject Invalid Reporting Relationship",
  (): void => {
    organization.addEmployee({
      name: "Invalid Engineer",
      id: "E007",
      dateOfBirth: "04/15/1995",
      designation: Designation.ENGINEER,
      reportsTo: "E002"
    });
  }
);

// INVALID DATE
runDemo(
  "Reject Invalid Date",
  (): void => {
    organization.addEmployee({
      name: "Invalid Date Employee",
      id: "E008",
      dateOfBirth: "31/02/1990",
      designation: Designation.ENGINEER,
      reportsTo: "E004"
    });
  }
);

// INVALID REPORTS TO
runDemo(
  "Reject Non-existent reportsTo",
  (): void => {
    organization.addEmployee({
      name: "Invalid Manager",
      id: "E009",
      dateOfBirth: "05/10/1985",
      designation: Designation.MANAGER,
      reportsTo: "E999"
    });
  }
);

// ENGINEER CANNOT HAVE REPORTEES
runDemo(
  "Reject Engineer With Reportees",
  (): void => {
    organization.addEmployee({
      name: "Invalid Reportee",
      id: "E010",
      dateOfBirth: "05/20/1990",
      designation: Designation.MANAGER,
      reportsTo: "E005"
    });
  }
);

// DELETE EMPLOYEE WITH REPORTEES
runDemo(
  "Reject Delete Employee With Reportees",
  (): void => {
    organization.deleteEmployee("E004");
  }
);

// DELETE ENGINEER
runDemo(
  "Delete Engineer E005",
  (): void => {
    organization.deleteEmployee("E005");

    console.log(
      "Employee E005 deleted successfully."
    );
  }
);

// DELETE LEAD
runDemo(
  "Delete Lead E004",
  (): void => {
    organization.deleteEmployee("E004");

    console.log(
      "Employee E004 deleted successfully."
    );
  }
);

// UPATED NON-EXISTENT EMPLOYEE
runDemo(
  "Reject Update For Non-existent Employee",
  (): void => {
    organization.updateEmployee(
      "E999",
      {
        name: "Does Not Exist"
      }
    );
  }
);

// FINAL STATE
runDemo(
  "Final Organization State",
  (): void => {
    const employees:
      EmployeeData[] =
      organization.getAllEmployees();

    console.table(employees);
  }
);