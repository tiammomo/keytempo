package main

import (
	"context"
	"embed"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"time"

	"github.com/tiammomo/keytempo/internal/broker"
	"github.com/tiammomo/keytempo/internal/gateway"
)

//go:embed dist
var web embed.FS

func handle(ctx context.Context, path, _ string, data json.RawMessage) (any, int, error) {
	if path != "/api/query" {
		return nil, 404, errors.New("不存在此接口。")
	}
	if len(data) > 16384 {
		return nil, 400, errors.New("请检查连接参数和大小。")
	}
	ctx, cancel := context.WithTimeout(ctx, 9*time.Second)
	defer cancel()
	return broker.Query(ctx, "cache", data)
}

func main() {
	assets, err := fs.Sub(web, "dist")
	if err == nil {
		err = gateway.Run(gateway.App{Name: "KeyTempo", Port: 4381, Assets: assets, Handle: handle})
	}
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}
