import updateCourseMaterial from '#controllers/academic/updateCourseMaterial.js';
import removeCourseMaterial from '#controllers/academic/removeCourseMaterial.js';
import updateCourseAssignment from '#controllers/academic/updateCourseAssignment.js';
import listSchedule from '#controllers/academic/list.js';
import listTeacherSchedule from '#controllers/academic/listTeacherSchedule.js';
import listCourses from '#controllers/academic/listCourses.js';
import createCourse from '#controllers/academic/createCourse.js';
import getCourse from '#controllers/academic/getCourse.js';
import listCourseMaterials from '#controllers/academic/listCourseMaterials.js';
import createCourseMaterial from '#controllers/academic/createCourseMaterial.js';
import listGroupAssignments from '#controllers/academic/listGroupAssignments.js';
import listAssignments from '#controllers/academic/listAssignments.js';
import createAssignment from '#controllers/academic/createAssignment.js';
import getAssignment from '#controllers/academic/getAssignment.js';
import listAssignmentVariants from '#controllers/academic/listAssignmentVariants.js';
import createAssignmentVariant from '#controllers/academic/createAssignmentVariant.js';
import selectAssignmentVariant from '#controllers/academic/selectAssignmentVariant.js';
import listAssignmentGrades from '#controllers/academic/listAssignmentGrades.js';
import listMyAssignmentGrades from '#controllers/academic/listMyAssignmentGrades.js';
import createAssignmentGrade from '#controllers/academic/createAssignmentGrade.js';
import createSubmission from '#controllers/academic/createSubmission.js';
import listSubmissions from '#controllers/academic/listSubmissions.js';
import reviewSubmission from '#controllers/academic/reviewSubmission.js';
import listMySubmissions from '#controllers/academic/listMySubmissions.js';
import getSubmissionFile from '#controllers/academic/getSubmissionFile.js';
import openAttendance from '#controllers/academic/openAttendance.js';
import claimAttendance from '#controllers/academic/claimAttendance.js';
import listAttendance from '#controllers/academic/listAttendance.js';
import correctAttendance from '#controllers/academic/correctAttendance.js';
import closeAttendance from '#controllers/academic/closeAttendance.js';
import getMyAttendance from '#controllers/academic/getMyAttendance.js';
import listCourseAnnouncements from '#controllers/academic/listCourseAnnouncements.js';
import createCourseAnnouncement from '#controllers/academic/createCourseAnnouncement.js';
import overrideScheduleRoom from '#controllers/academic/overrideScheduleRoom.js';
import clearScheduleRoomOverride from '#controllers/academic/clearScheduleRoomOverride.js';

import attendanceHistory from '#controllers/academic/attendanceHistory.js';

export default [{
  verb: 'get',
  path: '/academic/v1/attendance/history',
  handler: attendanceHistory,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/schedule/today',
  handler: listSchedule,
}, {
  verb: 'get',
  path: '/academic/v1/schedule',
  handler: listSchedule,
}, {
  verb: 'put',
  path: '/academic/v1/schedule/:scheduleId/room-override',
  handler: overrideScheduleRoom,
  authedOnly: true,
}, {
  verb: 'delete',
  path: '/academic/v1/schedule/:scheduleId/room-override',
  handler: clearScheduleRoomOverride,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/schedule/me',
  handler: listTeacherSchedule,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/teachers/:teacherId/schedule',
  handler: listTeacherSchedule,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/courses',
  handler: listCourses,
  authedOnly: true,
}, {
  verb: 'post',
  path: '/academic/v1/courses',
  handler: createCourse,
  statusCode: 201,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/courses/:courseId',
  handler: getCourse,
  authedOnly: true,
}, {
  verb: 'put',
  path: '/academic/v1/courses/:courseId/materials/:materialId',
  handler: updateCourseMaterial,
  authedOnly: true,
}, {
  verb: 'delete',
  path: '/academic/v1/courses/:courseId/materials/:materialId',
  handler: removeCourseMaterial,
  authedOnly: true,
}, {
  verb: 'put',
  path: '/academic/v1/courses/:courseId/assignments/:assignmentId',
  handler: updateCourseAssignment,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/courses/:courseId/materials',
  handler: listCourseMaterials,
  authedOnly: true,
}, {
  verb: 'post',
  path: '/academic/v1/courses/:courseId/materials',
  handler: createCourseMaterial,
  statusCode: 201,
  authedOnly: true,
  upload: true,
}, {
  verb: 'get',
  path: '/academic/v1/courses/:courseId/announcements',
  handler: listCourseAnnouncements,
  authedOnly: true,
}, {
  verb: 'post',
  path: '/academic/v1/courses/:courseId/announcements',
  handler: createCourseAnnouncement,
  statusCode: 201,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/courses/:courseId/assignments',
  handler: listAssignments,
  authedOnly: true,
}, {
  verb: 'post',
  path: '/academic/v1/courses/:courseId/assignments',
  handler: createAssignment,
  statusCode: 201,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/assignments',
  handler: listGroupAssignments,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/assignments/:assignmentId',
  handler: getAssignment,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/assignments/:assignmentId/variants',
  handler: listAssignmentVariants,
  authedOnly: true,
}, {
  verb: 'post',
  path: '/academic/v1/assignments/:assignmentId/variants',
  handler: createAssignmentVariant,
  statusCode: 201,
  authedOnly: true,
}, {
  verb: 'post',
  path: '/academic/v1/assignments/:assignmentId/variant-selection',
  handler: selectAssignmentVariant,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/assignments/:assignmentId/grades',
  handler: listAssignmentGrades,
  authedOnly: true,
}, {
  verb: 'post',
  path: '/academic/v1/assignments/:assignmentId/grades',
  handler: createAssignmentGrade,
  statusCode: 201,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/assignments/:assignmentId/grades/me',
  handler: listMyAssignmentGrades,
  authedOnly: true,
}, {
  verb: 'post',
  path: '/academic/v1/assignments/:assignmentId/submissions',
  handler: createSubmission,
  multipleFiles: true,
  statusCode: 201,
  authedOnly: true,
  upload: true,
}, {
  verb: 'get',
  path: '/academic/v1/assignments/:assignmentId/submissions',
  handler: listSubmissions,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/assignments/:assignmentId/submissions/me',
  handler: listMySubmissions,
  authedOnly: true,
}, {
  verb: 'patch',
  path: '/academic/v1/submissions/:submissionId',
  handler: reviewSubmission,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/submissions/:submissionId/file',
  handler: getSubmissionFile,
  authedOnly: true,
}, {
  verb: 'post',
  path: '/academic/v1/schedule/:scheduleId/attendance',
  handler: openAttendance,
  statusCode: 201,
  authedOnly: true,
}, {
  verb: 'post',
  path: '/academic/v1/attendance/sessions/:sessionId/claim',
  handler: claimAttendance,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/attendance/sessions/:sessionId/records',
  handler: listAttendance,
  authedOnly: true,
}, {
  verb: 'get',
  path: '/academic/v1/attendance/sessions/:sessionId/records/me',
  handler: getMyAttendance,
  authedOnly: true,
}, {
  verb: 'put',
  path: '/academic/v1/attendance/sessions/:sessionId/records/:userId',
  handler: correctAttendance,
  authedOnly: true,
}, {
  verb: 'patch',
  path: '/academic/v1/attendance/sessions/:sessionId',
  handler: closeAttendance,
  authedOnly: true,
}];
