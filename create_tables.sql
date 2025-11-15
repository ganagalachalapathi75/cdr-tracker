CREATE TABLE IF NOT EXISTS cell_towers (
    id SERIAL PRIMARY KEY,
    mcc INT NOT NULL,
    mnc INT NOT NULL,
    lac INT NOT NULL,
    cell_id INT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    azimuth INT,
    UNIQUE (mcc, mnc, lac, cell_id)
);

CREATE TABLE IF NOT EXISTS device_location_logs (
    id SERIAL PRIMARY KEY,
    device_id VARCHAR(64) NOT NULL,
    timestamp TIMESTAMP NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    azimuth INT
);
