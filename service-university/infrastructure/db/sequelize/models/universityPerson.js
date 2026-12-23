export default ({ defineModel, DataTypes }) => {
  defineModel('UniversityPerson', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    sourceId: {
      type: DataTypes.STRING(64),
      allowNull: false,
      field: 'source_id',
    },
    externalPersonId: {
      type: DataTypes.STRING(128),
      allowNull: false,
      field: 'external_person_id',
    },
    email: {
      type: DataTypes.STRING(254),
      allowNull: false,
    },
    firstName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'first_name',
    },
    lastName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'last_name',
    },
    middleName: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'middle_name',
    },
    personType: {
      type: DataTypes.ENUM('student', 'employee'),
      allowNull: false,
      field: 'person_type',
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      allowNull: false,
    },
    sourceVersion: {
      type: DataTypes.STRING(128),
      allowNull: false,
      field: 'source_version',
    },
  }, {
    tableName: 'university_people',
    underscored: true,
    indexes: [{
      name: 'university_people_source_external_idx',
      unique: true,
      fields: ['source_id', 'external_person_id'],
    }, {
      name: 'university_people_source_email_idx',
      unique: true,
      fields: ['source_id', 'email'],
    }],
  });
};
