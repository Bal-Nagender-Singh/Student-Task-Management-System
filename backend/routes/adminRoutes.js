const express = require('express');
const {
  createDomain, getDomains, createGroup, getGroups, deleteGroup,
  getInterns, createIntern, updateIntern, deleteIntern,
  createTask, getTasks, deleteTask, markAttendance, updatePayment,
  generateReport, uploadExcel, bulkApproveUsers, getTaskResponses,
  getAllUsers, getFeedbacks, uploadStudyMaterial, getStudyMaterials, deleteStudyMaterial,
  updateUserRole, approveUser, createReviewRequest, getReviewRequests,
  evaluateTask, reassignTask
} = require('../controllers/adminController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

const router = express.Router();

router.use(authMiddleware);
router.use(roleMiddleware(['ADMIN']));

router.post('/domains', createDomain);
router.get('/domains', getDomains);
router.post('/groups', createGroup);
router.get('/groups', getGroups);
router.delete('/groups/:id', deleteGroup);

router.get('/interns', getInterns);
router.post('/interns', createIntern);
router.put('/interns/:id', updateIntern);
router.delete('/interns/:id', deleteIntern);

router.post('/tasks', createTask);
router.get('/tasks', getTasks);
router.delete('/tasks/:id', deleteTask);
router.get('/tasks/:id/responses', getTaskResponses);
router.post('/tasks/evaluate', evaluateTask);
router.post('/tasks/reassign', reassignTask);


router.post('/attendance', markAttendance);
router.put('/payments/:userId', updatePayment);

router.get('/reports', generateReport);
router.post('/upload-excel', upload.single('file'), uploadExcel);

router.get('/users', getAllUsers);
router.put('/users/:id/role', updateUserRole); 
router.post('/users/bulk-approve', bulkApproveUsers);
router.put('/users/:id/approve', approveUser);
router.delete('/users/:id', deleteIntern);

router.get('/reviews', getFeedbacks);
router.post('/review-requests', createReviewRequest);
router.get('/review-requests', getReviewRequests);

router.post('/materials', upload.single('file'), uploadStudyMaterial);
router.get('/materials', getStudyMaterials);
router.delete('/materials/:id', deleteStudyMaterial);

module.exports = router;
