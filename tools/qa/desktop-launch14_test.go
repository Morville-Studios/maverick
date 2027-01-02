// Local launcher lifecycle check. No installed browser, account or network is needed.
package desktop

import (
	"context"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"testing"
	"time"
)

// A private copy of the test binary acts as the child process in the launcher.
func TestMain(m *testing.M) {
	if mode := os.Getenv("MAVERICK_QA_CHILD"); mode != "" {
		if err := browser(mode); err != nil {
			os.Exit(2)
		}
		os.Exit(0)
	}
	os.Exit(m.Run())
}

func browser(mode string) error {
	var profile, origin string
	for _, arg := range os.Args[1:] {
		if strings.HasPrefix(arg, "--user-data-dir=") {
			profile = strings.TrimPrefix(arg, "--user-data-dir=")
		}
		if strings.HasPrefix(arg, "--app=") {
			origin = strings.TrimPrefix(arg, "--app=")
		}
	}
	base := os.Getenv("MAVERICK_QA_ROOT")
	u, err := url.Parse(origin)
	if err != nil || base == "" || u.Scheme != "http" || u.Hostname() != "127.0.0.1" ||
		u.Path != "/" || profile != filepath.Join(base, "Maverick", "TraceFixture") {
		return fmt.Errorf("unexpected launch")
	}
	if err := os.MkdirAll(profile, 0700); err != nil {
		return err
	}
	marker := filepath.Join(profile, "session")
	if mode == "clean" {
		if _, err := os.Stat(marker); !os.IsNotExist(err) {
			return fmt.Errorf("expected fresh profile")
		}
		if err := os.WriteFile(marker, []byte("owned"), 0600); err != nil {
			return err
		}
	} else if data, err := os.ReadFile(marker); err != nil || string(data) != "owned" {
		return fmt.Errorf("lost profile")
	}
	client := &http.Client{Timeout: 2 * time.Second, Transport: &http.Transport{DisableKeepAlives: true}}
	check := func(method, path string, status int) error {
		req, err := http.NewRequest(method, origin+path, nil)
		if err != nil {
			return err
		}
		res, err := client.Do(req)
		if err != nil {
			return err
		}
		defer res.Body.Close()
		data, err := io.ReadAll(res.Body)
		if err != nil || res.StatusCode != status || (method == "GET" && status == 200 && string(data) != "game") {
			return fmt.Errorf("bad game response")
		}
		return nil
	}
	for _, probe := range []struct {
		method, path string
		status       int
	}{{"HEAD", "", 200}, {"POST", "", 403}, {"GET", "missing", 404}} {
		if err := check(probe.method, probe.path, probe.status); err != nil {
			return err
		}
	}
	if mode != "early" {
		for i := 0; i < 2; i++ {
			if err := check("GET", "?ignored=private", 200); err != nil {
				return err
			}
		}
	}
	return os.WriteFile(filepath.Join(base, mode), []byte(u.Host), 0600)
}

func TestDesktopTrace(t *testing.T) {
	dir := t.TempDir()
	must := func(err error) {
		t.Helper()
		if err != nil {
			t.Fatal(err)
		}
	}
	write := func(name string, data []byte) {
		must(os.MkdirAll(filepath.Dir(name), 0700))
		must(os.WriteFile(name, data, 0700))
	}
	launcher, err := os.ReadFile("../desktop/launcher.go")
	must(err)
	write(filepath.Join(dir, "main.go"), launcher)
	write(filepath.Join(dir, "public", "index.html"), []byte("game"))
	helper := filepath.Join(dir, "chromium")
	exe := filepath.Join(dir, "fixture")
	switch runtime.GOOS {
	case "windows":
		helper = filepath.Join(dir, "Chromium", "Application", "chrome.exe")
		exe += ".exe"
	case "linux":
	default:
		t.Fatal("run on Windows or Linux")
	}
	self, err := os.Executable()
	must(err)
	binary, err := os.ReadFile(self)
	must(err)
	write(helper, binary)
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Minute)
	defer cancel()
	build := exec.CommandContext(ctx, "go", "build", "-buildvcs=false", "-ldflags",
		"-X main.title=TraceFixture -X main.port=0", "-o", exe, "main.go")
	build.Dir = dir
	build.Env = append(os.Environ(), "CGO_ENABLED=0", "GOPROXY=off", "GOWORK=off", "GOTOOLCHAIN=local")
	if data, err := build.CombinedOutput(); err != nil {
		t.Fatalf("fixture build failed %v %s", err, data)
	}
	for _, mode := range []string{"clean", "repeat", "early", "restart", "quiet"} {
		t.Run(mode, func(t *testing.T) {
			ctx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
			defer cancel()
			cmd := exec.CommandContext(ctx, exe)
			cmd.Dir = dir
			// No installed browser on PATH or in any launcher search directory.
			cmd.Env = []string{"PATH=" + dir, "ProgramFiles=" + dir, "ProgramFiles(x86)=" + dir,
				"LOCALAPPDATA=" + dir, "APPDATA=" + dir, "XDG_CONFIG_HOME=" + dir,
				"MAVERICK_QA_ROOT=" + dir, "MAVERICK_QA_CHILD=" + mode}
			if mode != "quiet" {
				cmd.Env = append(cmd.Env, "MAVERICK_DESKTOP_TRACE=1")
			}
			data, err := cmd.CombinedOutput()
			if err != nil {
				t.Fatalf("fixture exit %v", err)
			}
			events := []string{"browser_started", "first_game_get", "browser_exit"}
			if mode == "early" {
				events = []string{"browser_started", "browser_exit"}
			}
			if mode == "quiet" {
				events = nil
			}
			remaining := string(data)
			var previous uint64
			for _, event := range events {
				line, rest, found := strings.Cut(remaining, "\n")
				raw, valid := strings.CutPrefix(line, "maverick-desktop "+event+" elapsed_us=")
				elapsed, err := strconv.ParseUint(raw, 10, 64)
				if !found || !valid || err != nil || elapsed < previous {
					t.Fatalf("invalid trace at %s", event)
				}
				previous, remaining = elapsed, rest
			}
			if remaining != "" {
				t.Fatal("unexpected launcher output")
			}
			address, err := os.ReadFile(filepath.Join(dir, mode))
			if err != nil {
				t.Fatal("missing child receipt")
			}
			conn, err := net.DialTimeout("tcp4", string(address), time.Second)
			if err == nil {
				conn.Close()
				t.Fatal("service still listening after process exit")
			}
		})
	}
}
