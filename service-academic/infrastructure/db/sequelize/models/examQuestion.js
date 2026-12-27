export default ({ defineModel, DataTypes }) => {
  defineModel('ExamQuestion', {
    subject: { type: DataTypes.STRING(255), primaryKey: true },
    position: { type: DataTypes.INTEGER, primaryKey: true },
    prompt: { type: DataTypes.TEXT, allowNull: false },
  }, { tableName: 'exam_questions', timestamps: false });
};
