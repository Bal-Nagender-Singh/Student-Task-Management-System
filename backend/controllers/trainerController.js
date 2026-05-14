const prisma = require('../utils/prismaClient');

exports.getTrainerDashboard = async (req, res) => {
  try {
    const tasks = await prisma.task.findMany({
      include: { domain: true, group: true }
    });
    const interns = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      include: { domain: true, groups: true, tasks: true }
    });
    res.json({ tasks, interns });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching trainer data' });
  }
};
