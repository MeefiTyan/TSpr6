"use strict";
// Enums
// Статус студента
var StudentStatus;
(function (StudentStatus) {
    StudentStatus["Active"] = "Active";
    StudentStatus["Academic_Leave"] = "Academic_Leave";
    StudentStatus["Graduated"] = "Graduated";
    StudentStatus["Expelled"] = "Expelled";
})(StudentStatus || (StudentStatus = {}));
// Тип курсу
var CourseType;
(function (CourseType) {
    CourseType["Mandatory"] = "Mandatory";
    CourseType["Optional"] = "Optional";
    CourseType["Special"] = "Special";
})(CourseType || (CourseType = {}));
// Семестри
var Semester;
(function (Semester) {
    Semester["First"] = "First";
    Semester["Second"] = "Second";
})(Semester || (Semester = {}));
// Оцінки
var GradeValue;
(function (GradeValue) {
    GradeValue[GradeValue["Excellent"] = 5] = "Excellent";
    GradeValue[GradeValue["Good"] = 4] = "Good";
    GradeValue[GradeValue["Satisfactory"] = 3] = "Satisfactory";
    GradeValue[GradeValue["Unsatisfactory"] = 2] = "Unsatisfactory";
})(GradeValue || (GradeValue = {}));
// Факультети
var Faculty;
(function (Faculty) {
    Faculty["Computer_Science"] = "Computer_Science";
    Faculty["Economics"] = "Economics";
    Faculty["Law"] = "Law";
    Faculty["Engineering"] = "Engineering";
})(Faculty || (Faculty = {}));
// UniversityManagementSystem
class UniversityManagementSystem {
    constructor() {
        this.students = [];
        this.courses = [];
        this.registrations = [];
        this.grades = [];
        this.studentIdCounter = 1;
        this.courseIdCounter = 1;
    }
    // Додати курс (допоміжно)
    addCourse(course) {
        const newCourse = { id: this.courseIdCounter++, ...course };
        this.courses.push(newCourse);
        return newCourse;
    }
    // Реєстрація студента
    enrollStudent(student) {
        const newStudent = { id: this.studentIdCounter++, ...student };
        this.students.push(newStudent);
        return newStudent;
    }
    // Реєстрація студента на курс
    registerForCourse(studentId, courseId) {
        const student = this.students.find(s => s.id === studentId);
        const course = this.courses.find(c => c.id === courseId);
        if (!student)
            throw new Error("Студента не знайдено");
        if (!course)
            throw new Error("Курс не знайдено");
        // Перевірка статусу студента
        if (student.status !== StudentStatus.Active) {
            throw new Error("Студент не може реєструватися на курс через статус");
        }
        // Перевірка факультету
        if (student.faculty !== course.faculty) {
            throw new Error("Студент не може реєструватися на курс іншого факультету");
        }
        // Перевірка кількості студентів
        const registeredCount = this.registrations.filter(r => r.courseId === courseId).length;
        if (registeredCount >= course.maxStudents) {
            throw new Error("У курсі немає вільних місць");
        }
        // Перевірка, чи вже зареєстрований
        const alreadyRegistered = this.registrations.some(r => r.studentId === studentId && r.courseId === courseId);
        if (alreadyRegistered) {
            throw new Error("Студент вже зареєстрований на цей курс");
        }
        this.registrations.push({ studentId, courseId });
    }
    // Виставлення оцінки
    setGrade(studentId, courseId, grade) {
        const isRegistered = this.registrations.some(r => r.studentId === studentId && r.courseId === courseId);
        if (!isRegistered) {
            throw new Error("Студент не зареєстрований на курс — не можна виставити оцінку");
        }
        this.grades.push({
            studentId,
            courseId,
            grade,
            date: new Date(),
            semester: Semester.First // або можна отримувати з курсу
        });
    }
    // Оновлення статусу
    updateStudentStatus(studentId, newStatus) {
        const student = this.students.find(s => s.id === studentId);
        if (!student)
            throw new Error("Студента не знайдено");
        // Валідація переходів статусів
        if (student.status === StudentStatus.Expelled || student.status === StudentStatus.Graduated) {
            throw new Error("Статус випускника/відрахованого не можна змінити");
        }
        student.status = newStatus;
    }
    // Список студентів факультету
    getStudentsByFaculty(faculty) {
        return this.students.filter(s => s.faculty === faculty);
    }
    // Оцінки студента
    getStudentGrades(studentId) {
        return this.grades.filter(g => g.studentId === studentId);
    }
    // Курси факультету на семестр
    getAvailableCourses(faculty, semester) {
        return this.courses.filter(c => c.faculty === faculty && c.semester === semester);
    }
    // Середній бал
    calculateAverageGrade(studentId) {
        const studentGrades = this.getStudentGrades(studentId);
        if (studentGrades.length === 0)
            return 0;
        const sum = studentGrades.reduce((acc, g) => acc + g.grade, 0);
        return sum / studentGrades.length;
    }
    // Список відмінників факультету (середній ≥ 4.5)
    getExcellentStudents(faculty) {
        return this.getStudentsByFaculty(faculty).filter(s => {
            const avg = this.calculateAverageGrade(s.id);
            return avg >= 4.5;
        });
    }
}
// Приклад використання
const UMS = new UniversityManagementSystem();
// Додаємо курс
const course1 = UMS.addCourse({
    name: "Algorithms",
    type: CourseType.Mandatory,
    credits: 6,
    semester: Semester.First,
    faculty: Faculty.Computer_Science,
    maxStudents: 2
});
// Реєстрація студента
const student1 = UMS.enrollStudent({
    fullName: "Іван Іванов",
    faculty: Faculty.Computer_Science,
    year: 1,
    status: StudentStatus.Active,
    enrollmentDate: new Date(),
    groupNumber: "CS-12"
});
// Реєстрація на курс
UMS.registerForCourse(student1.id, course1.id);
// Виставлення оцінки
UMS.setGrade(student1.id, course1.id, GradeValue.Excellent);
// Середній бал
console.log("Середній бал:", UMS.calculateAverageGrade(student1.id));
// Відмінники
console.log("Відмінники:", UMS.getExcellentStudents(Faculty.Computer_Science));
