FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd -m ctf && chown -R ctf /app
RUN mkdir -p /app/db && chown ctf /app/db
USER ctf
ENV NEBULA_HOST=0.0.0.0 NEBULA_DB=/app/db/nebula.db
EXPOSE 5000
CMD ["python", "app.py"]
