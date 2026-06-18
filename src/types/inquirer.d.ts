declare module 'inquirer' {
  export interface Question {
    type?: string;
    name: string;
    message: string;
    default?: any;
    validate?: (input: any) => boolean | string | Promise<boolean | string>;
    choices?: any;
    filter?: (input: any) => any;
    when?: boolean | ((answers: any) => boolean);
  }

  export function prompt<T = any>(questions: Question[]): Promise<T>;
  export default { prompt };
}