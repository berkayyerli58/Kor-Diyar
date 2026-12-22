//go:build !windows

package main

import "fmt"

func message(s string) { fmt.Println(s) }
func browse(u string)  { fmt.Println("Aç:", u) }

func closeOld() {}
