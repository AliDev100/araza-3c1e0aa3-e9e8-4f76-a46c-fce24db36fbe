module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  testRegex: '\\.(spec|test)\\.ts$',
  transform: {
    '^.+\\.ts$': 'ts-jest'
  },
  setupFiles: ['reflect-metadata'],
  moduleNameMapper: {
    '^@secure-rbac/data(.*)$': '<rootDir>/../../libs/data/src$1',
    '^@secure-rbac/(.*)$': '<rootDir>/../../libs/$1/src/index.ts'
  },
  globals: {
    'ts-jest': {
      diagnostics: false
    }
  },
  moduleDirectories: ['node_modules', '<rootDir>/node_modules', '<rootDir>/../../node_modules']
};
