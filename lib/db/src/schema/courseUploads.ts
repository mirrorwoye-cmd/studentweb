import { pgTable, serial, text, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { studentsTable } from "./students";

export const courseUploadsTable = pgTable("course_uploads", {
  id: serial("id").primaryKey(),
  lecturerId: integer("lecturer_id").notNull().references(() => usersTable.id),
  studentDbId: integer("student_db_id").notNull().references(() => studentsTable.id),
  courseCode: text("course_code").notNull(),
  courseTitle: text("course_title").notNull(),
  caScore: real("ca_score").notNull(),
  examScore: real("exam_score").notNull(),
  attendance: real("attendance").notNull(),
  creditUnits: integer("credit_units").notNull().default(3),
  semester: text("semester").notNull().default("First"),
  academicSession: text("academic_session").notNull().default("2024/2025"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCourseUploadSchema = createInsertSchema(courseUploadsTable).omit({ id: true, createdAt: true });
export type InsertCourseUpload = z.infer<typeof insertCourseUploadSchema>;
export type CourseUpload = typeof courseUploadsTable.$inferSelect;
