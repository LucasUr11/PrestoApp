import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';

import { nombreArchivoPdf } from './nombreArchivo';
import { Presupuesto } from './presupuesto';
import { armarHtml } from './presupuestoHtml';

// Convierte el presupuesto en un archivo PDF y devuelve donde quedó guardado.-
export const crearPdf = async (presupuesto: Presupuesto): Promise<string> => {
    const { uri } = await Print.printToFileAsync({
        html: armarHtml(presupuesto),
        width:595,
        height: 842,
    });

    const origen = new File(uri);
    const destino = new File(Paths.cache, nombreArchivoPdf(presupuesto));
    if (destino.exists) destino.delete();
    await origen.copy(destino);

    return destino.uri;
};