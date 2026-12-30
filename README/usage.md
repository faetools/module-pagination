Import the module in the configuration of the site or module:

```yaml
module:
  imports:
    - path: github.com/faetools/module-pagination
```

Then put the links into the layout of single pages:

```go-html-template
{{ partial "prev-next" . }}
```

The first and the last page of a section have one link only.

Its style goes into the bundle of [module-css-bundler](https://github.com/faetools/module-css-bundler), so each page needs `{{ partial "head/css" . }}` in its head.
