import os
import glob
from django.core.management.base import BaseCommand
from django.db import connection, utils
from django.conf import settings
from cosodulieu.sqlparser import parse_sql

class Command(BaseCommand):
    help = 'Chạy các file SQL setup CSDL'

    def handle(self, *args, **options):
        db_dir = os.path.join(settings.BASE_DIR, 'db')
        sql_files = sorted(glob.glob(os.path.join(db_dir, '[0-9][0-9][0-9]_*.sql')))

        with connection.cursor() as cursor:
            for file_path in sql_files:
                filename = os.path.basename(file_path)
                if filename.startswith('000_'):
                    continue

                if options['verbosity'] >= 1:
                    self.stdout.write(f"Đang chạy {filename}...")

                with open(file_path, 'r', encoding='utf-8') as f:
                    statements = parse_sql(f.read())
                    for stmt in statements:
                        try:
                            cursor.execute(stmt.sql)
                        except (utils.OperationalError, utils.ProgrammingError) as e:
                            err_code = e.args[0]
                            if err_code in stmt.ignore_errors:
                                continue
                            self.stderr.write(f"Lỗi lệnh: {stmt.sql}")
                            raise
        self.stdout.write(self.style.SUCCESS('Setup CSDL hoàn tất!'))
