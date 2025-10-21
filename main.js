import Mustache from 'mustache';
import csv from 'csv-parser';
import fs from 'fs';
import { readFile, writeFile } from 'fs/promises';

// The CSV columns we expect
const COLUMNS = {
    TITLE: 'Title',
    BOOK: 'Book',
    Page: 'Page'
}

// The number of columns for the index
const NUMBER_OF_PAGE_COLUMNS = 3;

async function main() {
    console.log("Starting program")
    const resultsByLetter = new Map();
    const template = await readFile('./templates/index.mustache', { encoding: 'utf-8' })

    const readCSV = new Promise((resolve, reject) => {
        const results = [];
        fs.createReadStream('./data/data.csv')
            .pipe(csv())
            .on('error', reject)
            .on('data', (data) => results.push(data))
            .on('end', () => {
                resolve(results)
            });
    })

    const results = await readCSV;

    for (let i = 0; i < 26; i++) {
        const charCode = 97 + i; // ASCII code for 'a' is 97
        const letter = String.fromCharCode(charCode);
        resultsByLetter.set(letter, [])
    }

    for (const result of results) {
        const letter = result[COLUMNS.TITLE][0].toLowerCase();
        const normalizedResult = {}

        for (const key in result) {
            if (!key) {
                continue
            }
            normalizedResult[key.toLowerCase()] = result[key]
        }

        normalizedResult.pages = normalizedResult.page.split(';')

        resultsByLetter.get(letter).push(normalizedResult)

    }

    const view = {
        indexTitle: "SEC 540 Index",
        columns: []
    }

    for (let i = 0; i < NUMBER_OF_PAGE_COLUMNS; i++) {
        view.columns.push([])
    }

    const sizePerColumn = 26 / NUMBER_OF_PAGE_COLUMNS;

    let columnIndex = 0;
    let j = 0;
    for (const [key, value] of resultsByLetter.entries()) {
        const columnToUse = view.columns[columnIndex]
        columnToUse.push({ letter: key, entries: value, empty: value.length < 1 })
        j++;
        if (j >= sizePerColumn) {
            j = 0;
            columnIndex++;
        }
    }

    const out = Mustache.render(template, view);


    await writeFile('./out/index.html', out)

    console.log("...done")

}

main()