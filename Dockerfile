FROM gcc:latest


RUN apt-get update && apt-get install -y cmake


COPY . /usr/src/myapp
WORKDIR /usr/src/myapp


RUN mkdir -p build && \
    cd build && \
    cmake -DCMAKE_POLICY_DEFAULT_CMP0135=NEW .. && \
    make


WORKDIR /usr/src/myapp

CMD ["./build/wolt_app"]