import { InfluxDB } from '@influxdata/influxdb-client';

const url = 'http://localhost:8086';
const token = 'dev-token-please-change';
const org = 'rvce';
const bucket = 'electrolyser';

const queryApi = new InfluxDB({ url, token }).getQueryApi(org);

export const fetchLatestTelemetry = async () => {
  const fluxQuery = `
    from(bucket: "${bucket}")
      |> range(start: -1m)
      |> filter(fn: (r) => r["_measurement"] == "electrolyser_sensor")
      |> last()
  `;

  const results = {};
  
  return new Promise((resolve, reject) => {
    queryApi.queryRows(fluxQuery, {
      next(row, tableMeta) {
        const o = tableMeta.toObject(row);
        results[o._field] = {
          value: o._value,
          time: o._time,
          unit: o.unit || ''
        };
      },
      error(error) {
        console.error('InfluxDB Query Error:', error);
        reject(error);
      },
      complete() {
        resolve(results);
      },
    });
  });
};

export const fetchHistoricalData = async (field, range = '-1h') => {
  const fluxQuery = `
    from(bucket: "${bucket}")
      |> range(start: ${range})
      |> filter(fn: (r) => r["_measurement"] == "electrolyser_sensor")
      |> filter(fn: (r) => r["_field"] == "${field}")
      |> aggregateWindow(every: 10s, fn: mean, createEmpty: false)
      |> yield(name: "mean")
  `;

  const data = [];
  
  return new Promise((resolve, reject) => {
    queryApi.queryRows(fluxQuery, {
      next(row, tableMeta) {
        const o = tableMeta.toObject(row);
        data.push({
          time: new Date(o._time).toLocaleTimeString(),
          value: o._value
        });
      },
      error(error) {
        reject(error);
      },
      complete() {
        resolve(data);
      },
    });
  });
};
