import getDashboard from '../controllers/course/dashboard.js';
import updateCourseMaterial from '../controllers/courseMaterial/update.js';
import removeCourseMaterial from '../controllers/courseMaterial/remove.js';
import updateCourseAssignment from '../controllers/assignment/update.js';
import listCourses from '../controllers/course/list.js';
import createCourse from '../controllers/course/create.js';
import getCourse from '../controllers/course/get.js';
import listCourseMaterials from '../controllers/courseMaterial/list.js';
import createCourseMaterial from '../controllers/courseMaterial/create.js';
import listGroupAssignments from '../controllers/assignment/listForGroup.js';
import listAssignments from '../controllers/assignment/list.js';
import getAssignment from '../controllers/assignment/get.js';
import createAssignment from '../controllers/assignment/create.js';
import listVariants from '../controllers/assignmentVariant/list.js';
import createVariant from '../controllers/assignmentVariant/create.js';
import selectVariant from '../controllers/assignmentVariant/select.js';
import listGrades from '../controllers/grade/list.js';
import createGrade from '../controllers/grade/create.js';
import submitAssignment from '../controllers/submission/submit.js';
import listSubmissions from '../controllers/submission/list.js';
import reviewSubmission from '../controllers/submission/review.js';
import getSubmissionFile from '../controllers/submission/file.js';
import openAttendance from '../controllers/attendance/open.js';
import getAttendanceContext from '../controllers/attendance/getContext.js';
import claimAttendance from '../controllers/attendance/claim.js';
import listAttendance from '../controllers/attendance/list.js';
import correctAttendance from '../controllers/attendance/correct.js';
import closeAttendance from '../controllers/attendance/close.js';
import getMyAttendance from '../controllers/attendance/getMine.js';
import exportAttendanceForIntegration from '../controllers/attendance/exportForIntegration.js';
import listCourseAnnouncements from '../controllers/courseAnnouncement/list.js';
import createCourseAnnouncement from '../controllers/courseAnnouncement/create.js';

import attendanceHistory from '../controllers/attendance/history.js';

import syncUniversityCourses from '../controllers/course/sync.js';

export default {
  getDashboard: { handler: getDashboard },
  updateCourseAssignment: { handler: updateCourseAssignment },
  removeCourseMaterial: { handler: removeCourseMaterial },
  updateCourseMaterial: { handler: updateCourseMaterial },
  syncUniversityCourses: { handler: syncUniversityCourses },
  attendanceHistory: { handler: attendanceHistory },
  listCourses: { handler: listCourses },
  createCourse: { handler: createCourse },
  getCourse: { handler: getCourse },
  listCourseMaterials: { handler: listCourseMaterials },
  createCourseMaterial: { handler: createCourseMaterial },
  listGroupAssignments: { handler: listGroupAssignments },
  listAssignments: { handler: listAssignments },
  getAssignment: { handler: getAssignment },
  createAssignment: { handler: createAssignment },
  listAssignmentVariants: { handler: listVariants },
  createAssignmentVariant: { handler: createVariant },
  selectAssignmentVariant: { handler: selectVariant },
  listAssignmentGrades: { handler: listGrades },
  createAssignmentGrade: { handler: createGrade },
  submitAssignment: { handler: submitAssignment },
  listSubmissions: { handler: listSubmissions },
  reviewSubmission: { handler: reviewSubmission },
  getSubmissionFile: { handler: getSubmissionFile },
  openAttendance: { handler: openAttendance },
  getAttendanceContext: { handler: getAttendanceContext },
  claimAttendance: { handler: claimAttendance },
  listAttendance: { handler: listAttendance },
  correctAttendance: { handler: correctAttendance },
  closeAttendance: { handler: closeAttendance },
  getMyAttendance: { handler: getMyAttendance },
  exportAttendanceForIntegration: { handler: exportAttendanceForIntegration },
  listCourseAnnouncements: { handler: listCourseAnnouncements },
  createCourseAnnouncement: { handler: createCourseAnnouncement },
};
