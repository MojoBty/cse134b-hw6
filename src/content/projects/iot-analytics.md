---
title: IoT Time-Series Analytics Platform
summary: A platform that collects simulated sensor readings, archives historical data, and generates forecasts.
technologies:
  - Python and Flask
  - InfluxDB
  - OpenStack Swift and Parquet
  - Pandas and Prophet
  - Docker
repo: MojoBty/IoT-Time-Series-Data-Analytics-Platform
order: 2
---

## My Contributions

I simulated three IoT sensors and ingested approximately 259,000
time-series records daily using Flask and InfluxDB. I built a Pandas
workflow to compute hourly and daily aggregates across more than 1.8
million records weekly.

## Data Processing Workflow

1. Generate readings from three simulated sensors.
2. Ingest readings through Flask and store them in InfluxDB.
3. Compute hourly and daily aggregates using Pandas.
4. Archive historical data as compressed Parquet files in Swift object
   storage.
5. Generate 24-hour forecasts for sensor temperature and resource usage
   using Prophet.

## Technical Focus

The platform combines time-series queries with *object storage* for
compressed long-term retention. It also uses historical readings to
produce forecasts.

## Challenges and Lessons

The biggest challenge for this project was designing the data
processing workflow. I had to organize the timestamps and aggregate the
data into consistent intervals. This taught me the importance of data
preparation for analysis.
