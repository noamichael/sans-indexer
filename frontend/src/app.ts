import { LitElement, css, html } from 'lit'
import { customElement, query, state } from 'lit/decorators.js'
import Papa from 'papaparse';

interface IndexRow {
  title: string
  book: string
  page: string
  pages: string[]
}

interface IndexViewResult {
  letter: string
  entries: IndexRow[]
}

// The CSV columns we expect
const COLUMNS = {
  TITLE: 'Title',
  BOOK: 'Book',
  Page: 'Page'
}

@customElement('index-app')
export class IndexApp extends LitElement {

  @query('input[type=file]')
  fileInput!: HTMLInputElement

  @query('select')
  columnSelect!: HTMLSelectElement

  @state()
  private indexTitle: string = "Index"

  @state()
  private columns: IndexViewResult[][] = []

  @state()
  private numberOfColumns = 3

  private results: IndexRow[] = []

  render() {
    return html`
      <div class="controls hidden-print">
        <input type="file" accept=".csv" @change=${this.onFileSelect}>
        <input name="pageTitle" type="text" placeholder="Page Title" .value=${this.indexTitle} @keyup=${this.onTitleKeyUp}>
        <div class="column-select">
          <label for="numberOfColumns">Columns</label>
          <select id="numberOfColumns" @change=${this.onColumnsChange}>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3" selected>3</option>
            <option value="4">4</option>
          </select>
        </div>
        <button ?disabled=${!this.results.length} @click=${this.print}>Print</button>
      </div>
      <h1>${this.indexTitle || 'SEC Index'}</h1>
      ${this.results.length ? this.renderColumns() : 'Please upload a CSV to continue.'}
    `
  }

  renderColumns() {
    return html`
      <div class="columns">
        ${this.columns.map(results => html`
          <div class="column">
            ${results.map(result => html`
              <div class="letter">
                  <div class="title">${result.letter}</div>
                  <div class="entries">
                    ${result.entries.length ? result.entries.map(e => this.renderEntry(e)) : html`No Entries`}
                  </div>
              </div>
            `)}
          </div>    
        `)}
      </div>
    `
  }

  renderEntry(entry: IndexRow) {
    return html`
     <div class="entry">
        <div class="entry-title">${entry.title}</div>
        <div class="entry-pages"> 
            ${entry.pages.map(page => html`
            <div class="page">
                ${entry.book}:${page}
            </div>
            `)}
        </div>
    </div>`;
  }

  print() {
    window.print();
  }

  private onColumnsChange() {
    this.numberOfColumns = Number(this.columnSelect.value)
    this.processResults()
  }

  private async onFileSelect() {
    if (!this.fileInput.files) {
      return
    }

    const file = this.fileInput.files[0]

    const csvText = await file.text()

    const parsed = Papa.parse(csvText, { header: true })

    this.results = parsed.data as IndexRow[]

    this.processResults();
  }

  private processResults() {
    if (!this.results.length) {
      return
    }

    const resultsByLetter = new Map();
    const sizePerColumn = 26 / this.numberOfColumns;
    for (let i = 0; i < 26; i++) {
      const charCode = 97 + i; // ASCII code for 'a' is 97
      const letter = String.fromCharCode(charCode);
      resultsByLetter.set(letter, [])
    }

    for (const result of this.results) {
      const dynamicResult = result as any
      const letter = dynamicResult[COLUMNS.TITLE][0].toLowerCase();
      const normalizedResult = {} as any

      for (const key in dynamicResult) {
        if (!key) {
          continue
        }
        normalizedResult[key.toLowerCase()] = dynamicResult[key]
      }

      normalizedResult.pages = normalizedResult.page.split(';')

      resultsByLetter.get(letter).push(normalizedResult)

    }

    const columns: IndexViewResult[][] = []


    for (let i = 0; i < this.numberOfColumns; i++) {
      columns.push([] as IndexViewResult[])
    }

    let columnIndex = 0;
    let j = 0;
    for (const [key, value] of resultsByLetter.entries()) {
      const columnToUse = columns[columnIndex]
      columnToUse.push({ letter: key, entries: value })
      j++;
      if (j >= sizePerColumn) {
        j = 0;
        columnIndex++;
      }
    }

    this.columns = columns;
  }

  private onTitleKeyUp(event: InputEvent) {
    this.indexTitle = (event.target as HTMLInputElement).value
  }

  static styles = css`
    :host {
      display: block;
      margin: 1em;
      width: 100%;
      max-width: 1000px;
    }

    .controls {
      display: flex;
      justify-content: space-between;
    }

    @media print {
      :host {
        width: 100%;
      }
      .hidden-print {
        display: none !important;
      }
    }

    .columns {
        display: flex;
        flex-wrap: wrap;
        width: 100%;
        font-family: monospace;
        font-size: 10px;
    }

    .column {
        flex: 1;
    }

    .letter {
        margin-bottom: 1em;
    }

    .letter .title {
        font-size: 2em;
        text-transform: uppercase;
        font-weight: bold;
    }

    .entry {
        display: flex;
        justify-content: space-between;
    }

    .entry-pages {
        margin-right: 1em;
    }

  `
}

declare global {
  interface HTMLElementTagNameMap {
    'index-app': IndexApp
  }
}
