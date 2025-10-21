# SANS Indexer

Creates a book index based on a CSV file. Helpful for SANS exams.

## CSV Format

Create a CSV with the columns `Title`, `Book`, `Page`.

The page number can be a single number (`1`), a page range (`4-5`), or a semicolon separated list (`88;91;101-123`):

| Title          | Book | Page        |
|----------------|------|-------------|
| DevOps         | 1    | 1           |
| Kubernetes     | 1    | 4-5         |
| GitHub Actions | 2    | 88;91;100   |
| Ping           | 2    | 1,4-5,90;91 |

> **Note:** The script assumes the CSV data is under `./data/data.csv`.

## Running

To install dependencies:

```shell
npm install
```

To Run:

```shell
node main
```

The HTML page will be output to `out/index.html`. To print the index, simply do `ctrl+p` in your browser.
