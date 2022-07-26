/* tslint:disable */
export class UtilsPirata {

public static seSistemaIsPirata(): boolean {
    var data = new Date();
    return data.getFullYear() > 2022;
}

public static lancarErroSeSistemaPirata(): void {
    if (UtilsPirata.seSistemaIsPirata()) {
        throw new Error('O uso desta biblioteca foi interrompido porque ela é pirata. Mande email para edmarfagunde@gmail.com');
    }
}

}