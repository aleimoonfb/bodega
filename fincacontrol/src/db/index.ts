import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { schema } from './schema';
import { migrations } from './migrations';
import User from './models/User';
import Worker from './models/Worker';
import Tool from './models/Tool';
import ToolLoan from './models/ToolLoan';
import Generator from './models/Generator';
import GeneratorLog from './models/GeneratorLog';
import Block from './models/Block';
import Nave from './models/Nave';
import Sector from './models/Sector';
import PlasticRoll from './models/PlasticRoll';
import NavePlasticHistory from './models/NavePlasticHistory';

const adapter = new SQLiteAdapter({
  schema,
  migrations,
  dbName: 'fincacontrol',
  jsi: false,
  onSetUpError: (error) => {
    console.error('WatermelonDB setup error:', error);
  },
});

const database = new Database({
  adapter,
  modelClasses: [
    User,
    Worker,
    Tool,
    ToolLoan,
    Generator,
    GeneratorLog,
    Block,
    Nave,
    Sector,
    PlasticRoll,
    NavePlasticHistory,
  ],
});

export default database;
export {
  User,
  Worker,
  Tool,
  ToolLoan,
  Generator,
  GeneratorLog,
  Block,
  Nave,
  Sector,
  PlasticRoll,
  NavePlasticHistory,
};
