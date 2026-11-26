from typing import NamedTuple, List

class Statement(NamedTuple):
    sql: str
    ignore_errors: tuple[int, ...]

def parse_sql(text: str) -> List[Statement]:
    statements = []
    current_sql = []
    delimiter = ';'
    ignore_errors = []

    lines = text.split('\n')
    for line in lines:
        stripped = line.strip()

        if not stripped or (stripped.startswith('--') and not stripped.startswith('-- @ignore')):
            continue

        if stripped.startswith('-- @ignore'):
            parts = stripped.split('-- @ignore')[1].strip()
            ignore_errors = tuple(int(x.strip()) for x in parts.split(','))
            continue

        if stripped.upper().startswith('DELIMITER '):
            delimiter = stripped.split(' ')[1].strip()
            continue

        current_sql.append(line)

        if stripped.endswith(delimiter):
            sql_str = '\n'.join(current_sql).strip()
            if sql_str.endswith(delimiter):
                sql_str = sql_str[:-len(delimiter)].strip()

            if sql_str:
                statements.append(Statement(sql=sql_str, ignore_errors=ignore_errors))

            current_sql = []
            ignore_errors = tuple()

    return statements
