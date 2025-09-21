import { Router } from 'express';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/roleAuth.middleware.js';
import { createAgent, getAllAgents, getAgentById, updateAgent, deleteAgent } from '../controllers/agent.controller.js';
import { userRegisterValidator } from '../validators/user.validator.js';
import { validate } from '../middlewares/validator.middleware.js';
const router = Router();


// create agent
router.route('/create').post(verifyJWT, authorizeRoles('admin'), userRegisterValidator(), validate, createAgent);

// get all agents
router.route('/').get(verifyJWT, authorizeRoles('admin'), getAllAgents);

// get agent by id
router.route('/:id').get(verifyJWT, authorizeRoles('admin'), getAgentById);

// update agent
router.route('/update/:id').put(verifyJWT, authorizeRoles('admin'), updateAgent);

// delete agent
router.route('/delete/:id').delete(verifyJWT, authorizeRoles('admin'), deleteAgent);


export default router;