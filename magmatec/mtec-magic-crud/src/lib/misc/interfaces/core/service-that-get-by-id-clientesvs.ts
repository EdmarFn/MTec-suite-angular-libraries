
export interface ServiceThatGetByIdClienteSvs<T> {
  obterPorIdClienteSvs(id: number): Promise<T>;
}
