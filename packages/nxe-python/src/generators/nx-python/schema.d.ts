export interface NxPythonGeneratorSchema {
  name: string;
  template?: 'default' | 'django';
  tags?: string;
  directory?: string;
}
